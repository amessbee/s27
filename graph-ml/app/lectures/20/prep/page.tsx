import content from "../../../presentation/lectures/lecture-20/content.json";
import { Preparation } from "../../../presentation/shared/graph-ml/Preparation";

export const metadata = { title: "Lecture 20 preparation | CS4308" };
export default function LecturePreparation() {
  return <Preparation lecture="20" slides={content.slides} />;
}
