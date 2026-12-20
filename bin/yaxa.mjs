#!/usr/bin/env node
import process from 'node:process';
import { runYaxaCli } from './cli-core.mjs';

runYaxaCli(process.argv.slice(2)).then(
	(code) => {
		if (code !== 0) process.exitCode = code;
	},
	(err) => {
		console.error(err);
		process.exitCode = 1;
	}
);
