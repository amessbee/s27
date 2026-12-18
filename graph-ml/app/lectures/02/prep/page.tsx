import content from "../../../presentation/lectures/lecture-02/content.json";
import { Preparation } from "../../../presentation/shared/graph-ml/Preparation";

export const metadata = { title: "Lecture 02 preparation | CS4308" };
export default function LecturePreparation() {
  return <Preparation lecture="02" slides={content.slides} />;
}
