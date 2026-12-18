import content from "../../../presentation/lectures/lecture-01/content.json";
import { Preparation } from "../../../presentation/shared/graph-ml/Preparation";

export const metadata = { title: "Lecture 01 preparation | CS4308" };
export default function LecturePreparation() {
  return <Preparation lecture="01" slides={content.slides} />;
}
