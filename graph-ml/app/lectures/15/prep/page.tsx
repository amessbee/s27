import content from "../../../presentation/lectures/lecture-15/content.json";
import { Preparation } from "../../../presentation/shared/graph-ml/Preparation";

export const metadata = { title: "Lecture 15 preparation | CS4308" };
export default function LecturePreparation() {
  return (
    <Preparation
      lecture="15"
      session="75-minute midterm rehearsal"
      slides={content.slides}
    />
  );
}
