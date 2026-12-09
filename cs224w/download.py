"""Save the linked Stanford course materials beside this script."""
import hashlib
from concurrent.futures import ThreadPoolExecutor, as_completed
from tempfile import NamedTemporaryFile
from threading import local
import re
from pathlib import Path
from urllib.parse import urljoin, urlsplit

import requests
from bs4 import BeautifulSoup
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

root = Path(__file__).resolve().parent
base = 'https://web.stanford.edu/class/cs224w/'
workers = 6
thread_state = local()

def fetch(url):
    if not hasattr(thread_state, 'session'):
        session = requests.Session()
        retry = Retry(total=2, connect=0, read=0, backoff_factor=1,
                      status_forcelist=[429, 502, 503, 504])
        session.mount('https://', HTTPAdapter(max_retries=retry))
        thread_state.session = session
    session = thread_state.session
    try:
        response = session.get(url, timeout=(5, 90))
    except requests.exceptions.SSLError:
        raise
    except requests.ConnectionError:
        if not url.startswith(base):
            raise
        # The user supplied the public HTTP course URL. Try that same path
        # when HTTPS disconnects, while preserving certificate checks on redirects.
        response = session.get('http://' + url[len('https://'):], timeout=(5, 90))
    response.raise_for_status()
    return response.content

def save(path, data):
    with NamedTemporaryFile(dir=path.parent, suffix='.part', delete=False) as handle:
        temp = Path(handle.name)
        try:
            handle.write(data)
            handle.close()
            temp.replace(path)
        finally:
            temp.unlink(missing_ok=True)

def pdf(url):
    if 'arxiv.org/abs/' in url:
        url = url.replace('/abs/', '/pdf/')
    elif 'openreview.net/forum?' in url:
        url = url.replace('/forum?', '/pdf?')
    elif 'ieeexplore.ieee.org' in url and '10447704' in url:
        url = 'https://arxiv.org/pdf/2205.09801v2'  # Same-title author preprint.
    elif 'openreview.net/pdf?id=qaJxPhkYtD' in url:
        url = 'https://proceedings.iclr.cc/paper_files/paper/2024/file/b7b4a06644d0747c9482c4e25646a43f-Paper-Conference.pdf'
    elif url.rstrip('/') == 'https://ojs.aaai.org/index.php/AAAI/article/view/9491':
        url = 'https://nlp.csai.tsinghua.edu.cn/~lyk/publications/aaai2015_transr.pdf'
    elif 'openreview.net/pdf?id=AWg2tkbydO' in url:
        url = 'https://arxiv.org/pdf/2502.01122'
    data = fetch(url)
    if b'%PDF-' not in data[:1024]:
        page = BeautifulSoup(data, 'html.parser')
        tag = page.select_one('meta[name="citation_pdf_url" i]')
        link = tag.get('content') if tag else None
        if not link:
            tag = page.find('a', href=True, string=re.compile(r'^\s*(paper|pdf|download pdf)\s*$', re.I))
            link = tag.get('href') if tag else None
        if not link:
            raise ValueError('No downloadable PDF on the linked page')
        data = fetch(urljoin(url, link))
    if b'%PDF-' not in data[:1024] or b'%%EOF' not in data[-16384:]:
        raise ValueError('Incomplete or invalid PDF')
    return data

def download(path, url):
    if not path.exists():
        save(path, pdf(url))

def main():
    original = root / 'stanford-original.html'
    try:
        print('Fetching Stanford’s course page…', flush=True)
        raw = fetch(base)
        if 'Optional Readings' not in BeautifulSoup(raw, 'html.parser').get_text(' ', strip=True):
            raise ValueError('Stanford returned a page without the course schedule')
        save(original, raw)
    except (requests.RequestException, ValueError) as exc:
        print(f'Homepage unavailable ({exc}). Using the saved schedule and trying individual resources.', flush=True)
        raw = (original if original.exists() else root / 'schedule.html').read_bytes()
    page = BeautifulSoup(raw, 'html.parser')
    table = next(t for t in page.find_all('table') if 'Optional Readings' in t.get_text(' ', strip=True))
    for a in page.select('a[href]'):
        if not a['href'].startswith('#'):
            a['href'] = urljoin(base, a['href'])
    for tag in page.select('script, link[rel~=stylesheet]'):
        tag.decompose()
    style = page.new_tag('style')
    style.string = 'body{font:16px/1.45 system-ui;max-width:78rem;margin:auto;padding:2rem}td,th{vertical-align:top;padding:.5rem;border-bottom:1px solid #ccc}img{max-width:10rem}table{border-collapse:collapse}'
    (page.head or page).append(style)
    for tag in page.select('img[src]'):
        url = urljoin(base, tag['src'])
        name = Path(urlsplit(url).path).name
        path = root / 'assets' / (hashlib.sha256(url.encode()).hexdigest()[:8] + '-' + name)
        try:
            path.parent.mkdir(exist_ok=True)
            if not path.exists():
                save(path, fetch(url))
            tag['src'] = path.relative_to(root).as_posix()
        except requests.RequestException:
            tag['src'] = url
    pending = {}
    errors = []
    found = 0
    for tr in table.find_all('tr'):
        cells = tr.find_all('td', recursive=False)
        if len(cells) < 3:
            continue
        for a in cells[1].select('a[href]') + cells[2].select('a[href]'):
            url = a['href']
            title = a.get_text(' ', strip=True)
            slide = a in cells[1].select('a[href]')
            if slide and 'slides' not in title.lower():
                continue
            found += 1
            folder = root / ('slides' if slide else 'readings')
            folder.mkdir(exist_ok=True)
            if 'arxiv.org/pdf/' in url:
                url = re.sub(r'\.pdf$', '', url)
            name = cells[1].get_text(' ', strip=True) if slide else title
            slug = re.sub(r'[^\w-]+', '-', name).strip('-')[:110]
            path = folder / (slug + '.pdf')
            if path.exists():
                a['href'] = path.relative_to(root).as_posix()
            else:
                pending.setdefault((path, url), []).append(a)
    if not found:
        raise ValueError('No slide or reading links found in the schedule')
    previous = root / 'earlier-slides' / 'index.html'
    if previous.exists():
        link = page.new_tag('a', href='earlier-slides/index.html')
        link.string = 'Earlier Stanford slide versions available offline'
        (page.body or page).insert(0, link)
    save(root / 'index.html', page.encode())
    print(f'Fetching {len(pending)} missing files with up to {workers} workers.', flush=True)
    with ThreadPoolExecutor(max_workers=workers) as pool:
        jobs = {pool.submit(download, path, url): (path, url) for path, url in pending}
        for job in as_completed(jobs):
            path, url = jobs[job]
            links = pending[path, url]
            try:
                job.result()
                for link in links:
                    link['href'] = path.relative_to(root).as_posix()
                print('Saved', path.name, flush=True)
            except (requests.RequestException, ValueError, OSError) as exc:
                for link in links:
                    errors.append((path.name, url, str(exc)))
                    link.append(' [online only]')
            save(root / 'index.html', page.encode())
    for title, url, error in errors:
        print(f'Online only: {title} — {url} ({error})')
    print(f'{found - len(errors)} of {found} resource links available offline.')
    return int(bool(errors))

if __name__ == '__main__':
    try:
        raise SystemExit(main())
    except requests.RequestException as exc:
        raise SystemExit(f'Could not download the course page: {exc}')
