# Local trial results

The two waves used different questions. Only wave two is the post-change holdout. The additional Turkish exercise used a separate assistant for search phrasing. The English-assisted path in that exercise used the assistant's own reformulation.

Each row shows correct first and within three out of relevant prompts, incorrect first suggestions, the number of unlabelled suggestions among the first three (including secondary suggestions), controls with no owner and controls with no pointer at all, median and nearest-rank p95 milliseconds, timeouts, failures including timeouts and exact decision matches out of all cases. A dash means not assessed. Unlabelled suggestions may be related. English means a separate restatement alongside the original. Every retrieval path uses zero additional generative calls. The question-only path gets no assistant idea or prior context. The proposal control sees the proposed action. Native and English see the active subject as context for follow-ups. This is a workflow comparison, not a pure ranking comparison.

## Diagnostic wave after changes

| Group | Path | First | Top 3 | Wrong first | Other in 3 | No owner | No pointer | Median | p95 | Timeouts | Failures | Decisions |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| all | prompt | 10/30 | 12/30 | 6 | 16 | 6/6 | 5/6 | 208 | 227 | 0 | 0 | – |
| all | proposal | 16/30 | 18/30 | 7 | 37 | 6/6 | 5/6 | 213 | 335 | 0 | 0 | 23/36 |
| all | native | 22/30 | 24/30 | 8 | 49 | 6/6 | 6/6 | 173 | 251 | 0 | 0 | 27/36 |
| all | english | 24/30 | 25/30 | 7 | 55 | 5/6 | 4/6 | 224 | 396 | 0 | 0 | – |
| ar | prompt | 0/5 | 0/5 | 0 | 0 | 1/1 | 1/1 | 0 | 0 | 0 | 0 | – |
| de | prompt | 3/5 | 3/5 | 0 | 1 | 1/1 | 1/1 | 211 | 226 | 0 | 0 | – |
| en | prompt | 2/5 | 3/5 | 2 | 5 | 1/1 | 0/1 | 202 | 209 | 0 | 0 | – |
| es | prompt | 2/5 | 3/5 | 1 | 2 | 1/1 | 1/1 | 215 | 224 | 0 | 0 | – |
| fr | prompt | 2/5 | 2/5 | 0 | 1 | 1/1 | 1/1 | 211 | 227 | 0 | 0 | – |
| tr | prompt | 1/5 | 1/5 | 3 | 7 | 1/1 | 1/1 | 216 | 246 | 0 | 0 | – |
| ar | proposal | 0/5 | 0/5 | 0 | 0 | 1/1 | 1/1 | 33 | 34 | 0 | 0 | 1/6 |
| de | proposal | 4/5 | 4/5 | 0 | 7 | 1/1 | 1/1 | 213 | 333 | 0 | 0 | 4/6 |
| en | proposal | 3/5 | 4/5 | 2 | 8 | 1/1 | 0/1 | 209 | 311 | 0 | 0 | 4/6 |
| es | proposal | 3/5 | 4/5 | 2 | 8 | 1/1 | 1/1 | 219 | 335 | 0 | 0 | 5/6 |
| fr | proposal | 4/5 | 4/5 | 1 | 6 | 1/1 | 1/1 | 211 | 302 | 0 | 0 | 4/6 |
| tr | proposal | 2/5 | 2/5 | 2 | 8 | 1/1 | 1/1 | 221 | 339 | 0 | 0 | 5/6 |
| ar | native | 4/5 | 4/5 | 1 | 8 | 1/1 | 1/1 | 144 | 251 | 0 | 0 | 5/6 |
| de | native | 4/5 | 5/5 | 1 | 9 | 1/1 | 1/1 | 197 | 223 | 0 | 0 | 5/6 |
| en | native | 5/5 | 5/5 | 0 | 7 | 1/1 | 1/1 | 139 | 213 | 0 | 0 | 5/6 |
| es | native | 3/5 | 4/5 | 2 | 8 | 1/1 | 1/1 | 153 | 227 | 0 | 0 | 4/6 |
| fr | native | 4/5 | 4/5 | 1 | 8 | 1/1 | 1/1 | 142 | 250 | 0 | 0 | 4/6 |
| tr | native | 2/5 | 2/5 | 3 | 9 | 1/1 | 1/1 | 178 | 538 | 0 | 0 | 4/6 |
| ar | english | 4/5 | 4/5 | 1 | 10 | 1/1 | 0/1 | 201 | 366 | 0 | 0 | – |
| de | english | 5/5 | 5/5 | 0 | 10 | 1/1 | 1/1 | 257 | 324 | 0 | 0 | – |
| en | english | 5/5 | 5/5 | 0 | 7 | 1/1 | 1/1 | 149 | 233 | 0 | 0 | – |
| es | english | 4/5 | 5/5 | 2 | 10 | 0/1 | 0/1 | 244 | 299 | 0 | 0 | – |
| fr | english | 4/5 | 4/5 | 1 | 9 | 1/1 | 1/1 | 221 | 293 | 0 | 0 | – |
| tr | english | 2/5 | 2/5 | 3 | 9 | 1/1 | 1/1 | 338 | 603 | 0 | 0 | – |
| direct | prompt | 3/6 | 4/6 | 1 | 2 | – | – | 210 | 225 | 0 | 0 | – |
| followup | prompt | 0/6 | 0/6 | 1 | 2 | – | – | 198 | 209 | 0 | 0 | – |
| indirect | prompt | 7/12 | 8/12 | 3 | 11 | – | – | 214 | 246 | 0 | 0 | – |
| proposal | prompt | 0/6 | 0/6 | 1 | 1 | – | – | 195 | 212 | 0 | 0 | – |
| unrelated | prompt | – | – | 0 | 0 | 6/6 | 5/6 | 212 | 219 | 0 | 0 | – |
| direct | proposal | 4/6 | 5/6 | 1 | 6 | – | – | 214 | 226 | 0 | 0 | 5/6 |
| followup | proposal | 0/6 | 0/6 | 3 | 7 | – | – | 203 | 211 | 0 | 0 | 1/6 |
| indirect | proposal | 7/12 | 8/12 | 3 | 16 | – | – | 214 | 249 | 0 | 0 | 6/12 |
| proposal | proposal | 5/6 | 5/6 | 0 | 8 | – | – | 322 | 339 | 0 | 0 | 5/6 |
| unrelated | proposal | – | – | 0 | 0 | 6/6 | 5/6 | 204 | 218 | 0 | 0 | 6/6 |
| direct | native | 6/6 | 6/6 | 0 | 6 | – | – | 93 | 538 | 0 | 0 | 6/6 |
| followup | native | 2/6 | 3/6 | 4 | 13 | – | – | 200 | 229 | 0 | 0 | 3/6 |
| indirect | native | 8/12 | 9/12 | 4 | 21 | – | – | 216 | 251 | 0 | 0 | 6/12 |
| proposal | native | 6/6 | 6/6 | 0 | 9 | – | – | 189 | 207 | 0 | 0 | 6/6 |
| unrelated | native | – | – | 0 | 0 | 6/6 | 6/6 | 92 | 99 | 0 | 0 | 6/6 |
| direct | english | 6/6 | 6/6 | 0 | 7 | – | – | 179 | 603 | 0 | 0 | – |
| followup | english | 4/6 | 4/6 | 2 | 12 | – | – | 234 | 266 | 0 | 0 | – |
| indirect | english | 8/12 | 9/12 | 4 | 23 | – | – | 295 | 396 | 0 | 0 | – |
| proposal | english | 6/6 | 6/6 | 0 | 11 | – | – | 263 | 341 | 0 | 0 | – |
| unrelated | english | – | – | 1 | 2 | 5/6 | 4/6 | 177 | 253 | 0 | 0 | – |

## Locked second wave

| Group | Path | First | Top 3 | Wrong first | Other in 3 | No owner | No pointer | Median | p95 | Timeouts | Failures | Decisions |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| all | prompt | 11/30 | 12/30 | 5 | 13 | 6/6 | 4/6 | 204 | 227 | 0 | 0 | – |
| all | proposal | 13/30 | 15/30 | 8 | 33 | 6/6 | 4/6 | 208 | 332 | 0 | 0 | 20/36 |
| all | native | 22/30 | 25/30 | 8 | 44 | 6/6 | 5/6 | 158 | 249 | 0 | 0 | 30/36 |
| all | english | 24/30 | 25/30 | 6 | 46 | 6/6 | 4/6 | 202 | 380 | 0 | 0 | 30/36 |
| ar | prompt | 0/5 | 0/5 | 0 | 0 | 1/1 | 1/1 | 0 | 0 | 0 | 0 | – |
| de | prompt | 3/5 | 3/5 | 1 | 2 | 1/1 | 1/1 | 208 | 227 | 0 | 0 | – |
| en | prompt | 3/5 | 3/5 | 0 | 0 | 1/1 | 0/1 | 191 | 205 | 0 | 0 | – |
| es | prompt | 2/5 | 2/5 | 1 | 3 | 1/1 | 1/1 | 205 | 220 | 0 | 0 | – |
| fr | prompt | 2/5 | 3/5 | 1 | 3 | 1/1 | 1/1 | 205 | 210 | 0 | 0 | – |
| tr | prompt | 1/5 | 1/5 | 2 | 5 | 1/1 | 0/1 | 204 | 247 | 0 | 0 | – |
| ar | proposal | 0/5 | 0/5 | 0 | 0 | 1/1 | 1/1 | 34 | 35 | 0 | 0 | 1/6 |
| de | proposal | 3/5 | 3/5 | 1 | 7 | 1/1 | 1/1 | 213 | 338 | 0 | 0 | 4/6 |
| en | proposal | 3/5 | 4/5 | 2 | 5 | 1/1 | 0/1 | 207 | 308 | 0 | 0 | 4/6 |
| es | proposal | 3/5 | 3/5 | 1 | 4 | 1/1 | 1/1 | 221 | 324 | 0 | 0 | 5/6 |
| fr | proposal | 3/5 | 4/5 | 1 | 6 | 1/1 | 1/1 | 208 | 306 | 0 | 0 | 4/6 |
| tr | proposal | 1/5 | 1/5 | 3 | 11 | 1/1 | 0/1 | 204 | 332 | 0 | 0 | 2/6 |
| ar | native | 5/5 | 5/5 | 0 | 4 | 1/1 | 1/1 | 129 | 214 | 0 | 0 | 5/6 |
| de | native | 4/5 | 4/5 | 1 | 9 | 1/1 | 1/1 | 128 | 221 | 0 | 0 | 5/6 |
| en | native | 4/5 | 5/5 | 1 | 8 | 1/1 | 0/1 | 185 | 239 | 0 | 0 | 6/6 |
| es | native | 4/5 | 4/5 | 1 | 4 | 1/1 | 1/1 | 128 | 212 | 0 | 0 | 6/6 |
| fr | native | 4/5 | 5/5 | 1 | 6 | 1/1 | 1/1 | 128 | 249 | 0 | 0 | 5/6 |
| tr | native | 1/5 | 2/5 | 4 | 13 | 1/1 | 1/1 | 153 | 464 | 0 | 0 | 3/6 |
| ar | english | 5/5 | 5/5 | 0 | 5 | 1/1 | 1/1 | 198 | 328 | 0 | 0 | 5/6 |
| de | english | 4/5 | 4/5 | 1 | 9 | 1/1 | 1/1 | 194 | 283 | 0 | 0 | 5/6 |
| en | english | 4/5 | 5/5 | 1 | 8 | 1/1 | 0/1 | 183 | 256 | 0 | 0 | 5/6 |
| es | english | 4/5 | 4/5 | 1 | 5 | 1/1 | 0/1 | 190 | 320 | 0 | 0 | 6/6 |
| fr | english | 5/5 | 5/5 | 0 | 6 | 1/1 | 1/1 | 202 | 323 | 0 | 0 | 5/6 |
| tr | english | 2/5 | 2/5 | 3 | 13 | 1/1 | 1/1 | 232 | 550 | 0 | 0 | 4/6 |
| direct | prompt | 4/6 | 5/6 | 1 | 1 | – | – | 208 | 212 | 0 | 0 | – |
| followup | prompt | 0/6 | 0/6 | 0 | 0 | – | – | 187 | 210 | 0 | 0 | – |
| indirect | prompt | 7/12 | 7/12 | 3 | 10 | – | – | 206 | 247 | 0 | 0 | – |
| proposal | prompt | 0/6 | 0/6 | 1 | 2 | – | – | 199 | 204 | 0 | 0 | – |
| unrelated | prompt | – | – | 0 | 0 | 6/6 | 4/6 | 200 | 206 | 0 | 0 | – |
| direct | proposal | 4/6 | 5/6 | 1 | 5 | – | – | 207 | 219 | 0 | 0 | 5/6 |
| followup | proposal | 0/6 | 0/6 | 1 | 2 | – | – | 184 | 194 | 0 | 0 | 0/6 |
| indirect | proposal | 7/12 | 7/12 | 3 | 18 | – | – | 212 | 251 | 0 | 0 | 6/12 |
| proposal | proposal | 2/6 | 3/6 | 3 | 8 | – | – | 316 | 338 | 0 | 0 | 3/6 |
| unrelated | proposal | – | – | 0 | 0 | 6/6 | 4/6 | 203 | 211 | 0 | 0 | 6/6 |
| direct | native | 5/6 | 6/6 | 1 | 7 | – | – | 91 | 464 | 0 | 0 | 6/6 |
| followup | native | 4/6 | 6/6 | 2 | 6 | – | – | 172 | 249 | 0 | 0 | 6/6 |
| indirect | native | 9/12 | 9/12 | 3 | 21 | – | – | 175 | 229 | 0 | 0 | 8/12 |
| proposal | native | 4/6 | 4/6 | 2 | 10 | – | – | 164 | 166 | 0 | 0 | 4/6 |
| unrelated | native | – | – | 0 | 0 | 6/6 | 5/6 | 84 | 89 | 0 | 0 | 6/6 |
| direct | english | 6/6 | 6/6 | 0 | 7 | – | – | 173 | 550 | 0 | 0 | 6/6 |
| followup | english | 5/6 | 6/6 | 1 | 6 | – | – | 211 | 257 | 0 | 0 | 6/6 |
| indirect | english | 9/12 | 9/12 | 3 | 22 | – | – | 209 | 380 | 0 | 0 | 7/12 |
| proposal | english | 4/6 | 4/6 | 2 | 11 | – | – | 231 | 249 | 0 | 0 | 5/6 |
| unrelated | english | – | – | 0 | 0 | 6/6 | 4/6 | 153 | 163 | 0 | 0 | 6/6 |

## Additional Turkish cases

| Group | Path | First | Top 3 | Wrong first | Other in 3 | No owner | No pointer | Median | p95 | Timeouts | Failures | Decisions |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| all | prompt | 4/15 | 4/15 | 7 | 18 | 2/3 | 2/3 | 216 | 267 | 0 | 0 | – |
| all | proposal | 6/15 | 6/15 | 10 | 34 | 2/3 | 2/3 | 225 | 342 | 0 | 0 | 11/18 |
| all | native | 7/15 | 9/15 | 9 | 35 | 2/3 | 2/3 | 162 | 486 | 0 | 0 | – |
| all | english | 10/15 | 13/15 | 6 | 32 | 2/3 | 0/3 | 252 | 559 | 0 | 0 | 18/18 |
| direct | prompt | 3/3 | 3/3 | 0 | 3 | – | – | 215 | 225 | 0 | 0 | – |
| followup | prompt | 0/3 | 0/3 | 1 | 1 | – | – | 216 | 216 | 0 | 0 | – |
| indirect | prompt | 1/5 | 1/5 | 4 | 11 | – | – | 225 | 267 | 0 | 0 | – |
| proposal | prompt | 0/4 | 0/4 | 1 | 1 | – | – | 212 | 218 | 0 | 0 | – |
| unrelated | prompt | – | – | 1 | 2 | 2/3 | 2/3 | 221 | 223 | 0 | 0 | – |
| direct | proposal | 3/3 | 3/3 | 0 | 5 | – | – | 218 | 228 | 0 | 0 | 3/3 |
| followup | proposal | 0/3 | 0/3 | 3 | 5 | – | – | 210 | 218 | 0 | 0 | 0/3 |
| indirect | proposal | 1/5 | 1/5 | 4 | 13 | – | – | 225 | 261 | 0 | 0 | 2/5 |
| proposal | proposal | 2/4 | 2/4 | 2 | 8 | – | – | 323 | 342 | 0 | 0 | 3/4 |
| unrelated | proposal | – | – | 1 | 3 | 2/3 | 2/3 | 223 | 224 | 0 | 0 | 3/3 |
| direct | native | 3/3 | 3/3 | 0 | 5 | – | – | 100 | 486 | 0 | 0 | – |
| followup | native | 1/3 | 3/3 | 2 | 6 | – | – | 236 | 238 | 0 | 0 | – |
| indirect | native | 1/5 | 1/5 | 4 | 13 | – | – | 147 | 220 | 0 | 0 | – |
| proposal | native | 2/4 | 2/4 | 2 | 8 | – | – | 168 | 171 | 0 | 0 | – |
| unrelated | native | – | – | 1 | 3 | 2/3 | 2/3 | 88 | 91 | 0 | 0 | – |
| direct | english | 3/3 | 3/3 | 0 | 5 | – | – | 201 | 559 | 0 | 0 | 3/3 |
| followup | english | 2/3 | 3/3 | 1 | 6 | – | – | 264 | 289 | 0 | 0 | 3/3 |
| indirect | english | 3/5 | 4/5 | 2 | 10 | – | – | 238 | 265 | 0 | 0 | 5/5 |
| proposal | english | 2/4 | 3/4 | 2 | 8 | – | – | 258 | 259 | 0 | 0 | 4/4 |
| unrelated | english | – | – | 1 | 3 | 2/3 | 0/3 | 175 | 197 | 0 | 0 | 3/3 |
