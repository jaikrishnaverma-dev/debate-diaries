import { Source } from '@/types/message';

interface SourceCitationsProps {
  sources: Source[];
  compact?: boolean;
}

interface Source {
  title: string;
  url: string;
  snippet: string;
  credibility: 'high' | 'medium' | 'low';
}

const SourceCitations = ({ sources, compact = false }: SourceCitationsProps) => {
  // Function to get credibility badge color
  const getCredibilityColor = (credibility: string) => {
    switch (credibility) {
      case 'high':
        return 'bg-green-100 text-green-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (!sources || sources.length === 0) {
    return null;
  }

  return (
    <div className={`mt-4 ${compact ? 'text-sm' : ''}`}>
      <h4 className={`font-semibold mb-2 ${compact ? 'text-xs' : 'text-sm'}`}>
        Sources:
      </h4>
      <ul className={`space-y-2 ${compact ? 'text-xs' : 'text-sm'}`}>
        {sources.map((source, index) => (
          <li 
            key={index} 
            className={`p-3 rounded-lg border ${
              source.credibility === 'high' 
                ? 'border-green-200 bg-green-50' 
                : source.credibility === 'medium' 
                  ? 'border-yellow-200 bg-yellow-50' 
                  : 'border-red-200 bg-red-50'
            }`}
          >
            <div className="flex justify-between items-start">
              <a 
                href={source.url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="font-medium text-blue-600 hover:underline break-words flex-1 mr-2"
              >
                {source.title}
              </a>
              <span className={`text-xs px-2 py-1 rounded-full ${getCredibilityColor(source.credibility)}`}>
                {source.credibility}
              </span>
            </div>
            {source.snippet && (
              <p className="mt-2 text-gray-600 italic">
                "{source.snippet}"
              </p>
            )}
            <div className="mt-2 text-xs text-gray-500 truncate">
              {source.url}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default SourceCitations;