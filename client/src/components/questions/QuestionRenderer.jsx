import McqQuestion from './McqQuestion';
import ReorderQuestion from './ReorderQuestion';
import FillCodeQuestion from './FillCodeQuestion';

export default function QuestionRenderer({ question, value, onChange }) {
  const type = question?.type || 'mcq';

  switch (type) {
    case 'reorder':
      return <ReorderQuestion question={question} value={value} onChange={onChange} />;
    case 'fill_code':
      return <FillCodeQuestion question={question} value={value} onChange={onChange} />;
    case 'mcq':
    default:
      return <McqQuestion question={question} value={value} onChange={onChange} />;
  }
}