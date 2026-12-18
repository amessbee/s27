import content from "../../../presentation/lectures/lecture-04/content.json";
import { Preparation } from "../../../presentation/shared/graph-ml/Preparation";

export const metadata = { title: "Lecture 04 preparation | CS4308" };
export default function LecturePreparation() {
  return <Preparation lecture="04" slides={content.slides} />;
}
