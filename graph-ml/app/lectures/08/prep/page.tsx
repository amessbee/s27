import content from "../../../presentation/lectures/lecture-08/content.json";
import { Preparation } from "../../../presentation/shared/graph-ml/Preparation";

export const metadata = { title: "Lecture 08 preparation | CS4308" };
export default function LecturePreparation() {
  return <Preparation lecture="08" slides={content.slides} />;
}
