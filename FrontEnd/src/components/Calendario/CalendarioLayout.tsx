import { Icalendario } from "./interface";
import { MesStep } from "./MesStep";
import { Dias } from "./Dias";
import { Calendario } from "./Calendario";

interface CalendarioProps {
  days: Icalendario[];
}

export const CalendarioLayout = ({ days }: CalendarioProps) => {
  return (
    <div className="mt-10 text-center lg:col-start-8 lg:col-end-13 lg:row-start-1 lg:mt-9 xl:col-start-9">
      <MesStep />
      <Dias />
      <Calendario days={days} />
      <button
        type="button"
        className="mt-8 w-full rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
      >
        Add event
      </button>
    </div>
  );
};
