import content from "../../../presentation/lectures/lecture-19/content.json";
import { Preparation } from "../../../presentation/shared/graph-ml/Preparation";

export const metadata = { title: "Lecture 19 preparation | CS4308" };
export default function LecturePreparation() {
  return <Preparation lecture="19" slides={content.slides} />;
}
