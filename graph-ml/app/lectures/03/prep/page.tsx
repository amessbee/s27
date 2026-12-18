import content from "../../../presentation/lectures/lecture-03/content.json";
import { Preparation } from "../../../presentation/shared/graph-ml/Preparation";

export const metadata = { title: "Lecture 03 preparation | CS4308" };
export default function LecturePreparation() {
  return <Preparation lecture="03" slides={content.slides} />;
}
