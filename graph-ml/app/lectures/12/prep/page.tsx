import content from "../../../presentation/lectures/lecture-12/content.json";
import { Preparation } from "../../../presentation/shared/graph-ml/Preparation";

export const metadata = { title: "Lecture 12 preparation | CS4308" };
export default function LecturePreparation() {
  return <Preparation lecture="12" slides={content.slides} />;
}
