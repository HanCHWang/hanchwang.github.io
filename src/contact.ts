// Keep the display form in static HTML. Assemble the address only on interaction.
export const contactLabel = "hanwang1 [at] ethz [dot] ch";
export function emailAddress() {
  return contactLabel.replace(" [at] ", "@").replace(" [dot] ", ".");
}
