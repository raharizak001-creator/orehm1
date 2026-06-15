export interface SensorReading {
  id: number;
  timestamp: Date;
  distanceRaw: number;
  distanceFiltered: number;
  isSpike: boolean;
}

export type ReservoirShape = "cubic" | "cylindrical";

export interface CubicConfig {
  length: number;
  width: number;
  height: number;
  sensorHeight: number;
}

export interface CylindricalConfig {
  diameter: number;
  height: number;
  sensorHeight: number;
}

export interface ReservoirConfig {
  shape: ReservoirShape;
  cubic: CubicConfig;
  cylindrical: CylindricalConfig;
}

export interface RiverConfig {
  sensorToGround: number; // cm from sensor to river bed
}

export type MonitoringMode = "reservoir" | "river";

export interface AppConfig {
  mode: MonitoringMode;
  reservoir: ReservoirConfig;
  river: RiverConfig;
}

export type UserRole = "admin" | "visitor";

export interface WaterCalcResult {
  waterLevelCm: number;
  waterLevelPercent: number;
  volumeM3?: number;
  maxVolumeM3?: number;
}
