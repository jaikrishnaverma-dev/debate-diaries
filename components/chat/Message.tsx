import { Message as MessageType } from '@/types/message';
import { format } from 'date-fns';
import SourceCitations from './SourceCitations';

interface MessageProps {
  message: MessageType;
}

const Message = ({ message }: MessageProps) => {
  // In a real implementation, we'd compare message.senderId with the current user's ID
  // For now, just checking if it's an AI message
  const isAI = message.isAI;
  const isFactCheck = message.aiMetadata?.isFactCheck;

  return (
    <div className={`flex mb-4 ${isAI ? 'justify-start' : 'justify-end'}`}>
      <div 
        className={`max-w-xs md:max-w-md lg:max-w-lg rounded-lg px-4 py-2 ${
          isAI 
            ? 'bg-purple-100 text-gray-800' 
            : 'bg-blue-500 text-white'
        }`}
      >
        {!isAI && message.senderName && !isFactCheck && (
          <div className="text-xs font-semibold mb-1">
            {message.senderName}
          </div>
        )}
        
        {isAI && (
          <div className="text-xs font-semibold mb-1 flex items-center">
            <span className="bg-purple-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs mr-2">
              {isFactCheck ? '🔍' : '🤖'}
            </span>
            {isFactCheck ? 'Fact-Check Bot' : 'AI Assistant'}
          </div>
        )}
        
        <div className="text-sm">{message.content}</div>
        
        <div className={`text-xs mt-1 ${isAI ? 'text-purple-600' : 'text-blue-100'}`}>
          {format(new Date(message.timestamp), 'HH:mm')}
        </div>
        
        {/* Display AI metadata if this is a fact-check */}
        {isFactCheck && message.aiMetadata && (
          <div className="mt-3 p-3 bg-white bg-opacity-30 rounded-lg border border-gray-300 shadow-sm">
            <div className="font-semibold flex items-center">
              <span className="mr-2">🔍 Fact-Check</span>
              <span className={`px-2 py-1 rounded-full text-xs ${
                message.aiMetadata.verdict === 'true' ? 'bg-green-200 text-green-800' :
                message.aiMetadata.verdict === 'false' ? 'bg-red-200 text-red-800' :
                message.aiMetadata.verdict === 'misleading' ? 'bg-yellow-200 text-yellow-800' :
                'bg-gray-200 text-gray-800'
              }`}>
                {message.aiMetadata.verdict?.toUpperCase()}
              </span>
              <span className="ml-2 bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">
                Confidence: {message.aiMetadata.confidence}%
              </span>
            </div>
            
            {message.aiMetadata.sources && message.aiMetadata.sources.length > 0 && (
              <SourceCitations sources={message.aiMetadata.sources} compact={true} />
            )}
            
            {message.replyTo && (
              <div className="mt-2 text-xs italic border-l-2 border-gray-400 pl-2 py-1">
                Fact-checking: "{message.replyTo.preview}"
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Message;