import React from "react";
import { siExpress, siMysql, siDotenv } from "simple-icons";
import jwt from "../assets/logos/jwt-icon.svg";
import javascript from "../assets/logos/javascript.svg";
import openapi from "../assets/logos/openapi-icon.svg";
import node from "../assets/logos/nodejs-icon.svg";

// Original-color artwork from Iconify’s SVG Logos collection.
const artwork = { JWT: jwt, JavaScript: javascript, OpenAPI: openapi, "Node.js": node };
const marks = { Express: siExpress, MySQL: siMysql, dotenv: siDotenv };

export function TechnologyMark({ name }) {
  if (artwork[name]) return <img className="tech-mark" src={artwork[name]} alt="" />;
  const icon = marks[name];
  return (
    <svg className={name === "Express" ? "tech-mark rounded-sm bg-white p-px" : "tech-mark"} aria-hidden="true" viewBox="0 0 24 24">
      <path fill={`#${icon.hex}`} d={icon.path} />
    </svg>
  );
}
