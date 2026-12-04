export interface TitleProps {
  text1: string;
  text2: string;
}

const Title = ({ text1, text2 }: TitleProps) => {
  return (
    <h2 className="inline-flex gap-2 items-center mb-3">
      <span className="text-gray-500">
        {text1} <span className="text-gray-700 font-medium">{text2}</span>
      </span>
      <span className="w-8 sm:w-12 h-[1px] sm:h-[2px] bg-gray-700"></span>
    </h2>
  );
};

export default Title;
