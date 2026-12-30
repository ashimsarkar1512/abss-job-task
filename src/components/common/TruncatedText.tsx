import { Tooltip, Typography, type TypographyProps } from '@mui/material';

interface TruncatedTextProps extends Omit<TypographyProps, 'noWrap'> {
  text: string;
  tooltipTitle?: string;
}

export function TruncatedText({
  text,
  tooltipTitle,
  sx,
  ...rest
}: TruncatedTextProps) {
  const display = text || '—';

  return (
    <Tooltip title={tooltipTitle ?? display} arrow placement="top-start">
      <Typography
        noWrap
        sx={{
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          display: 'block',
          maxWidth: '100%',
          ...sx,
        }}
        {...rest}
      >
        {display}
      </Typography>
    </Tooltip>
  );
}
