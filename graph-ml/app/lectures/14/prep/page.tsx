import content from "../../../presentation/lectures/lecture-14/content.json";
import { Preparation } from "../../../presentation/shared/graph-ml/Preparation";

export const metadata = { title: "Lecture 14 preparation | CS4308" };
export default function LecturePreparation() {
  return <Preparation lecture="14" slides={content.slides} />;
}
