import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || ""
});

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface StreamingResponse {
  content: string;
  artifacts?: any[];
  searchResults?: any[];
  complete: boolean;
}

export class OpenAIService {
  async *streamChat(messages: ChatMessage[], options: {
    includeSearch?: boolean;
    dataContext?: string;
  } = {}): AsyncGenerator<StreamingResponse> {
    const systemMessage = this.buildSystemMessage(options);
    const allMessages = [systemMessage, ...messages];

    try {
      const stream = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: allMessages,
        stream: true,
        temperature: 0.7,
        max_tokens: 2000,
      });

      let content = '';
      let artifacts: any[] = [];
      let searchResults: any[] = [];

      for await (const chunk of stream) {
        const delta = chunk.choices[0]?.delta;
        if (delta?.content) {
          content += delta.content;
          
          // Check for artifact markers in the content
          const artifactMatch = this.extractArtifacts(content);
          if (artifactMatch) {
            artifacts = artifactMatch;
          }

          yield {
            content,
            artifacts,
            searchResults,
            complete: false
          };
        }
      }

      yield {
        content,
        artifacts,
        searchResults,
        complete: true
      };
    } catch (error) {
      throw new Error(`OpenAI API error: ${error.message}`);
    }
  }

  async generateArtifact(type: string, description: string, data?: any): Promise<any> {
    const prompt = this.buildArtifactPrompt(type, description, data);
    
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are an expert at creating various types of artifacts including charts, documents, and code. Always respond with valid JSON."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.3,
      });

      return JSON.parse(response.choices[0].message.content || '{}');
    } catch (error) {
      throw new Error(`Failed to generate artifact: ${error.message}`);
    }
  }

  private buildSystemMessage(options: any): ChatMessage {
    let systemContent = `You are a helpful AI assistant similar to Google Gemini. You can:
1. Have natural conversations and answer questions
2. Create artifacts like documents, charts, and visualizations
3. Analyze uploaded files and data sources
4. Help with various tasks and provide insights

When creating artifacts, use this format:
[ARTIFACT:type:title]
{
  "type": "chart|document|code|table",
  "title": "Artifact Title",
  "content": "artifact content or configuration",
  "metadata": {}
}
[/ARTIFACT]

Available artifact types:
- chart: For data visualizations (bar, line, pie charts)
- document: For text documents, reports, summaries
- code: For code snippets and programming examples
- table: For structured data tables`;

    if (options.includeSearch) {
      systemContent += "\n\nYou have access to web search results to provide up-to-date information.";
    }

    if (options.dataContext) {
      systemContent += `\n\nContext from uploaded files:\n${options.dataContext}`;
    }

    return {
      role: "system",
      content: systemContent
    };
  }

  private buildArtifactPrompt(type: string, description: string, data?: any): string {
    let prompt = `Create a ${type} artifact with the following description: ${description}`;
    
    if (data) {
      prompt += `\n\nUse this data: ${JSON.stringify(data)}`;
    }

    switch (type) {
      case 'chart':
        prompt += `\n\nReturn a JSON object with:
{
  "type": "chart",
  "title": "Chart Title",
  "chartType": "bar|line|pie|area",
  "data": [...],
  "config": {...}
}`;
        break;
      case 'document':
        prompt += `\n\nReturn a JSON object with:
{
  "type": "document",
  "title": "Document Title", 
  "content": "markdown content",
  "metadata": {...}
}`;
        break;
      case 'code':
        prompt += `\n\nReturn a JSON object with:
{
  "type": "code",
  "title": "Code Title",
  "language": "programming language",
  "content": "code content",
  "metadata": {...}
}`;
        break;
    }

    return prompt;
  }

  private extractArtifacts(content: string): any[] {
    const artifactRegex = /\[ARTIFACT:(\w+):([^\]]+)\]\s*(\{[\s\S]*?\})\s*\[\/ARTIFACT\]/g;
    const artifacts = [];
    let match;

    while ((match = artifactRegex.exec(content)) !== null) {
      try {
        const [, type, title, jsonContent] = match;
        const artifactData = JSON.parse(jsonContent);
        artifacts.push({
          type,
          title,
          ...artifactData
        });
      } catch (error) {
        console.error('Failed to parse artifact:', error);
      }
    }

    return artifacts;
  }
}

export const openaiService = new OpenAIService();
