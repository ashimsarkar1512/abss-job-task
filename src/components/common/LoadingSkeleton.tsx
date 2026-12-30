import { Box, Card, CardContent, Grid, Skeleton, Stack } from '@mui/material';

interface LoadingSkeletonProps {
  variant?: 'admin' | 'driver';
}

export function LoadingSkeleton({ variant = 'admin' }: LoadingSkeletonProps) {
  const cardCount = variant === 'admin' ? 5 : 3;

  return (
    <Stack spacing={3}>
      <Grid container spacing={2}>
        {Array.from({ length: cardCount }).map((_, index) => (
          <Grid
            key={index}
            size={{
              xs: 12,
              sm: 6,
              md: variant === 'admin' ? 2.4 : 4,
            }}
          >
            <Card>
              <CardContent>
                <Skeleton variant="text" width="55%" height={20} />
                <Skeleton variant="text" width="40%" height={36} sx={{ mt: 1 }} />
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {variant === 'admin' ? (
        <>
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Card>
                <CardContent>
                  <Skeleton variant="text" width="45%" height={28} />
                  <Skeleton variant="rounded" height={240} sx={{ mt: 1.5 }} />
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Card>
                <CardContent>
                  <Skeleton variant="text" width="45%" height={28} />
                  <Skeleton variant="rounded" height={240} sx={{ mt: 1.5 }} />
                </CardContent>
              </Card>
            </Grid>
          </Grid>
          <Card>
            <CardContent>
              <Skeleton variant="text" width="30%" height={28} />
              <Box sx={{ mt: 2 }}>
                {Array.from({ length: 6 }).map((_, index) => (
                  <Skeleton key={index} variant="rounded" height={44} sx={{ mb: 1 }} />
                ))}
              </Box>
            </CardContent>
          </Card>
        </>
      ) : (
        <Stack spacing={2}>
          {Array.from({ length: 3 }).map((_, index) => (
            <Card key={index}>
              <CardContent>
                <Skeleton variant="text" width="40%" height={24} />
                <Skeleton variant="text" width="75%" height={20} sx={{ mt: 1 }} />
                <Skeleton variant="rounded" height={40} sx={{ mt: 2 }} />
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}
    </Stack>
  );
}
