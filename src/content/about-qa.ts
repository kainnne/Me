export type AboutQaQuestion = {
  question: string;
  html: string;
};

export type AboutQaCategory = {
  title: string;
  questions: AboutQaQuestion[];
};
