import content from "../../../presentation/lectures/lecture-13/content.json";
import { Preparation } from "../../../presentation/shared/graph-ml/Preparation";

export const metadata = { title: "Lecture 13 preparation | CS4308" };
export default function LecturePreparation() {
  return <Preparation lecture="13" slides={content.slides} />;
}
