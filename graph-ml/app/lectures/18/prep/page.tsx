import content from "../../../presentation/lectures/lecture-18/content.json";
import { Preparation } from "../../../presentation/shared/graph-ml/Preparation";

export const metadata = { title: "Lecture 18 preparation | CS4308" };
export default function LecturePreparation() {
  return <Preparation lecture="18" slides={content.slides} />;
}
