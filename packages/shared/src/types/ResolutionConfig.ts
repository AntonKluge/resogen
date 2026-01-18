import z from 'zod';

// Maximum length constraints for input validation
const MAX_TITLE_LENGTH = 500;
const MAX_SHORT_FIELD_LENGTH = 100;
const MAX_DATE_LENGTH = 50;

export interface ResolutionConfig {
  resolutionName: string;
  committee: string;
  date: string;
  resolutionNumber: string;
  sequenceNumber: string;
  resolutionYear: string;
  meetingNumber: string;
}

export const resolutionConfigSchema = z.object({
  resolutionName: z.string().max(MAX_TITLE_LENGTH),
  committee: z.string().max(MAX_SHORT_FIELD_LENGTH),
  date: z.string().max(MAX_DATE_LENGTH),
  resolutionNumber: z.string().max(MAX_SHORT_FIELD_LENGTH),
  sequenceNumber: z.string().max(MAX_SHORT_FIELD_LENGTH),
  resolutionYear: z.string().max(MAX_SHORT_FIELD_LENGTH),
  meetingNumber: z.string().max(MAX_SHORT_FIELD_LENGTH),
});
