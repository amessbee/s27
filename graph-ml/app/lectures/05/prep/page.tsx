import content from "../../../presentation/lectures/lecture-05/content.json";
import { Preparation } from "../../../presentation/shared/graph-ml/Preparation";

export const metadata = { title: "Lecture 05 preparation | CS4308" };
export default function LecturePreparation() {
  return <Preparation lecture="05" slides={content.slides} />;
}
