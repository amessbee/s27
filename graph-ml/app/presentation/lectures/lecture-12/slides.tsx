"use client";
import content from "./content.json";
import type { SlideRendererProps } from "../../authoring";
import {
  WorkshopSlide,
  type WorkshopPage,
} from "../../shared/graph-ml/WorkshopSlide";

export const slides = content.slides as WorkshopPage[];
export function renderSlide(props: SlideRendererProps) {
  return (
    <WorkshopSlide
      {...props}
      slides={slides}
      id="12"
      topic="Attention, structure and baseline evidence"
    />
  );
}
