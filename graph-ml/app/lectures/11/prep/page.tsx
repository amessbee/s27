import content from "../../../presentation/lectures/lecture-11/content.json";
import { Preparation } from "../../../presentation/shared/graph-ml/Preparation";

export const metadata = { title: "Lecture 11 preparation | CS4308" };
export default function LecturePreparation() {
  return <Preparation lecture="11" slides={content.slides} />;
}
