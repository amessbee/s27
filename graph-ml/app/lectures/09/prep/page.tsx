import content from "../../../presentation/lectures/lecture-09/content.json";
import { Preparation } from "../../../presentation/shared/graph-ml/Preparation";

export const metadata = { title: "Lecture 09 preparation | CS4308" };
export default function LecturePreparation() {
  return <Preparation lecture="09" slides={content.slides} />;
}
