import SurveyCard, { type SurveyCardProps } from "../components/survey-card";

const DEFAULT_IMAGE =
  "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png";

const surveys: SurveyCardProps[] = Array.from({ length: 6 }).map((_, i) => ({
  title: `Sample Survey ${i + 1}`,
  description: "This is a sample survey description",
  view: 1600,
  count: 10,
  image: DEFAULT_IMAGE,
  address: `${i}`,
}));

export default function AllSurveys() {
  return (
    <div className="grid grid-cols-4 gap-4">
      <div className="flex flex-col justify-center items-center">
        <h1 className="text-2xl font-extrabold">Live Surveys</h1>
        <span className="font-light">Join the surveys!</span>
      </div>
      {surveys.map((survey) => (
        <SurveyCard key={survey.address} {...survey} />
      ))}
    </div>
  );
}
