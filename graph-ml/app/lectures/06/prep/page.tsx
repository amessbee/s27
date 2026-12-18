import content from "../../../presentation/lectures/lecture-06/content.json";
import { Preparation } from "../../../presentation/shared/graph-ml/Preparation";

export const metadata = { title: "Lecture 06 preparation | CS4308" };
export default function LecturePreparation() {
  return <Preparation lecture="06" slides={content.slides} />;
}
