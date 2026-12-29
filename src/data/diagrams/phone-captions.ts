/**
 * On a phone, pictures run from top to bottom. Captions that name a side need other words there, by their first words.
 * `null` keeps the wide picture, because its sides carry a meaning.
 */
const phoneCaptions: Record<string, string | null> = {
  "A cut pays for refused": "A cut pays for refused projects at the top and for bought tools at the bottom.",
  "Prepared documents above": null,
  "New things go in on the left": null,
  "Two cases are enough: something": null,
  "Each number passes the lower half": null,
  "Writing on the left": null,
  "The author waits only for the first row": null,
  "The search for 70 starts in the upper lane": null,
  "The moment after coach 5": null,
  "Only the two blocks in the middle": null,
  "From a and b, r is nearest": null,
  "Time runs to the right": "Time runs downwards. The merge commit has two parents.",
  "A change goes through three places": "A change goes through three places. Editing a file again after git add starts at the top once more.",
  "Read from left to right in time": "Read from top to bottom in time. The merge commit has two parents, and the merge base is the last common commit.",
  "Reset works from left to right": "Reset works from top to bottom and stops where the option says. Only the last step can destroy edits.",
  "Only children of places": null,
  "Each step to the right lets": "Each step down lets more people depend on the member. The step to protected is the large one.",
  "Begin at the top left": null,
  "Read from left to right: a thin circle": "Read from top to bottom: a thin circle starts, boxes are work, a diamond decides, a thick circle ends.",
  "The left clusters are in the west": null,
  "The window slides to the right": null,
  "Your code only knows the API": "Your code only knows the API. Everything after it can be changed without touching the code.",
  "A process that exists starts on the left": null,
  "Read upwards": null,
  "A slow database stops the page two layers above": null,
  "Small repairs happen below": null,
  "Needed parts stand in a row": null,
  "Wishes of the house stay at the top": null,
  "Above, the till is given": null,
  "Cheap checks come first": "Cheap checks come first. A mistake should stop as early as possible.",
  "The same version number travels": "The same version number travels from stage to production. In each environment, a person reads a new plan.",
};

/** Undefined when the caption fits both forms. */
export function phoneCaption(caption: string): string | null | undefined {
  const start = Object.keys(phoneCaptions).find((words) => caption.startsWith(words));
  return start === undefined ? undefined : phoneCaptions[start];
}
