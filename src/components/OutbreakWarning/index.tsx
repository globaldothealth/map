import { ReactNode, useState } from "react";
import {
  Backdrop,
  DialogContent,
  DialogContentText,
  Paper,
} from "@mui/material";
import { Close as CloseIcon } from "@mui/icons-material";
import { PaperProps } from "@mui/material/Paper";
import Draggable from "react-draggable";

import {
  StyledMapGuideDialog,
  StyledDialogTitle,
  CloseButton,
} from "src/components/MapGuide/styled";
import { selectOutbreakName } from "src/redux/App/selectors";
import { OutbreakNames } from "src/redux/App/slice";
import { useAppSelector } from "src/redux/hooks";

const TITLE_ID = "outbreak-warning";

const PaperComponent = (props: PaperProps) => {
  return (
    <Draggable
      handle={`#${TITLE_ID}`}
      cancel={'[class*="MuiDialogContent-root"]'}
    >
      <Paper {...props} sx={{ background: "rgb(0, 148, 226)" }} />
    </Draggable>
  );
};

// Warnings shown once per page load the first time the outbreak is selected.
const outbreakWarnings: Partial<
  Record<keyof typeof OutbreakNames, { title: string; content: ReactNode }>
> = {
  EbolaBVD: {
    title: "Important data update",
    content: (
      <>
        Due to operational resource constraints, curation of the Ebola BVD
        linelist ended in December 2026 while the outbreak was ongoing. The map
        reflects data through November 30, 2026, and does not represent the
        current situation. Global.health continues to contribute to the{" "}
        <a
          href="https://inrb-umie.github.io/BDBV2026-Epidemic_Dashboard/"
          target="_blank"
          rel="noopener noreferrer"
          style={{ textDecoration: "underline" }}
        >
          DRC Ebola Bundibugyo Epidemic Intelligence Dashboard
        </a>
        , a DRC-led international collaboration providing ongoing aggregated
        case data, epidemiological trends, risk modelling, symptom and contact
        tracing summaries, and genomic analyses. Please follow the dashboard for
        current outbreak information.
      </>
    ),
  },
};

export const OutbreakWarning: React.FC = () => {
  const outbreakName = useAppSelector(selectOutbreakName);
  // Held in memory only, so warnings reappear after the page is reopened.
  const [shownWarnings, setShownWarnings] = useState<
    ReadonlySet<keyof typeof OutbreakNames>
  >(new Set());
  const [openFor, setOpenFor] = useState<keyof typeof OutbreakNames | null>(
    null,
  );

  const warning = outbreakWarnings[outbreakName];

  // Open the warning the first time its outbreak is selected.
  if (warning && !shownWarnings.has(outbreakName)) {
    setShownWarnings(new Set(shownWarnings).add(outbreakName));
    setOpenFor(outbreakName);
  }

  const open = openFor === outbreakName;

  const handleClose = () => {
    setOpenFor(null);
  };

  if (!warning) return null;

  return (
    <StyledMapGuideDialog
      fullWidth
      maxWidth="md"
      open={open}
      onClose={handleClose}
      PaperComponent={PaperComponent}
      slots={{ backdrop: Backdrop }}
      slotProps={{ backdrop: { invisible: false } }}
      scroll="paper"
      aria-labelledby={TITLE_ID}
    >
      <StyledDialogTitle id={TITLE_ID} sx={{ color: "white" }}>
        {warning.title}
        <CloseButton aria-label="close" onClick={handleClose}>
          <CloseIcon />
        </CloseButton>
      </StyledDialogTitle>
      <DialogContent>
        <DialogContentText>{warning.content}</DialogContentText>
      </DialogContent>
    </StyledMapGuideDialog>
  );
};

export default OutbreakWarning;
