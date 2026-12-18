import content from "../../../presentation/lectures/lecture-07/content.json";
import { Preparation } from "../../../presentation/shared/graph-ml/Preparation";

export const metadata = { title: "Lecture 07 preparation | CS4308" };
export default function LecturePreparation() {
  return <Preparation lecture="07" slides={content.slides} />;
}
