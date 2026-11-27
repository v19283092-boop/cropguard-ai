export type HealthStatus = 'Healthy' | 'Mild Issue' | 'Critical Disease';

export type SeverityLevel = 'None' | 'Low' | 'Moderate' | 'High' | 'Critical';

export interface TreatmentRecommendation {
  treatmentType: string;
  activeIngredient: string;
  commercialNames: string[];
  dosageAndApplication: string;
  searchQuery: string;
}

export interface DiagnosisReport {
  isPlantOrSeed: boolean;
  nonPlantMessage?: string;
  identification: {
    commonName: string;
    scientificName: string;
    specimenType: string;
    healthStatus: HealthStatus;
    summary: string;
  };
  observation: {
    visualSymptoms: string[];
    likelyCauses: string;
  };
  diagnosis: {
    diseaseName: string;
    pathogenOrAgent: string;
    severityLevel: SeverityLevel;
    spreadMechanism: string;
  };
  treatments: TreatmentRecommendation[];
  preventiveTips: string[];
}

export interface SelectedImage {
  dataUrl: string;
  mimeType: string;
  fileName: string;
  fileSizeBytes: number;
  width?: number;
  height?: number;
}
