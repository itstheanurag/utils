import type { Row } from "../types";
import { image } from "./image";
import { photo } from "./photo";
import { video } from "./video";
import { audio } from "./audio";
import { subtitle } from "./subtitle";
import { pdf } from "./pdf";
import { files } from "./files";
import { docs } from "./docs";
import { business } from "./business";
import { text } from "./text";
import { developer } from "./developer";
import { data } from "./data";
import { json } from "./json";
import { color } from "./color";
import { seo } from "./seo";
import { social } from "./social";
import { generator } from "./generator";
import { converter } from "./converter";
import { calculator } from "./calculator";
import { finance } from "./finance";
import { health } from "./health";
import { time } from "./time";
import { security } from "./security";
import { writing } from "./writing";
import { web } from "./web";
import { math } from "./math";
import { encoding } from "./encoding";
import { random } from "./random";
import { qr } from "./qr";
import { mockups } from "./mockups";
import { utility } from "./utility";

export const rows: Record<string, Row[]> = {
  image,
  photo,
  video,
  audio,
  subtitle,
  pdf,
  files,
  docs,
  business,
  text,
  developer,
  data,
  json,
  color,
  seo,
  social,
  generator,
  converter,
  calculator,
  finance,
  health,
  time,
  security,
  writing,
  web,
  math,
  encoding,
  random,
  qr,
  mockups,
  utility,
};
