import content from "../../../presentation/lectures/lecture-17/content.json";
import { Preparation } from "../../../presentation/shared/graph-ml/Preparation";

export const metadata = { title: "Lecture 17 preparation | CS4308" };
export default function LecturePreparation() {
  return <Preparation lecture="17" slides={content.slides} />;
}
