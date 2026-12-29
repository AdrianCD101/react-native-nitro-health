/**
 * How heavy a {@linkcode MenstrualFlowSample} was.
 *
 * `unspecified` means there was flow, but not how heavy it was. `none` means the user logged that
 * there was no flow. Only iOS returns it.
 *
 * @see {@linkcode MenstrualFlowSample.flow}
 */
export type MenstrualFlowLevel = "unspecified" | "light" | "medium" | "heavy" | "none";

/**
 * Flow that can be written on both platforms. Health Connect can't store `none`.
 *
 * @see {@linkcode MenstrualFlowSampleInput.flow}
 */
export type WritableMenstrualFlowLevel = Exclude<MenstrualFlowLevel, "none">;
