# Gameplay and controls

[Open UofTA](https://augz.ai/uoft?lang=en) in a desktop or mobile browser. Choose **Free roam** to explore without a timer or **Select track** to start a race.

## Free roam

The map groups 200 locations into eight areas. Search by name, building code or alias in either language. Select a result to preview the route and estimated walking time. Choose **Visit** to go there immediately or **Guide me** for walking directions. Underground, the map switches to a [floor plan](docs/landmark.md#layout).

Markers near buildings open short stories about the people who studied there, campus history and research. The [field guide](docs/field-guide.md) lists the sources. Bikes and cars are available around campus. You can leave a vehicle and return to it during the same visit.

## Controls

| Action | Keyboard and mouse |
| --- | --- |
| Move and look around | **WASD** to move, mouse to look |
| Run or accelerate | **Shift** |
| Jump on foot or brake in a vehicle | **Space** |
| Interact | **E** when prompted, including the lift, bell or horn |
| Get on or off a bike, enter or leave a car | **B** near a vehicle. Slow down and leave room to exit. |
| Drive | **W** for throttle, **A / D** to steer, **S** to brake and then reverse |
| Change the car radio station | **Q** for next, **Z** for previous |
| Open the campus map or check the phone in After the Rain | **M** |
| Read a nearby story | **I** in free roam |
| Start or leave Goose Attack | **G** on the lawn in free roam. Use **E** to whistle during the game. |
| Return to the lawn | **R** in free roam |
| Hide or show the interface | **H** in free roam |
| Switch between day and night | **N** |
| Pause | **P** or **Esc** |
| Toggle full screen | **F** |

On a touchscreen, move with the stick and swipe to look around. Hold the sprint button or tap it to keep running. Action buttons change with your surroundings. When driving, steer with the stick and use the brake button to stop. Pull back on the stick once stopped to reverse.

The pause menu offers **Auto**, **Smooth** and **High** graphics settings. Auto adjusts the rendering resolution if the frame rate stays low.

## Timed races

In the track selector, choose a course with the arrow keys or **1–3**, then press **Enter**. Each course has its own clock, personal records and campus leaderboard.

| Course | Route | Approximate distance | Time limit |
| --- | --- | ---: | ---: |
| [After the Rain](https://augz.ai/uoft?lang=en&track=classic) | Gerstein Library to Convocation Hall | 168 m | 50 s |
| [St. George Rush](https://augz.ai/uoft?lang=en&track=george) | Bahen Centre to Robarts Library | 552 m | 150 s |
| [Finals Drive](https://augz.ai/uoft?lang=en&track=exam) | Jackman Institute to the Exam Centre | 2,013 m | 150 s |

Distances follow the course centreline. Your actual distance depends on the path you take.

- **After the Rain** lets you choose between the lawn and the ring road. Clearing a puddle and landing on dry ground restores stamina. Press **E** to ask people to move aside. Checking the phone leaves the clock running.
- **St. George Rush** lets you choose your route to the finish line at Robarts. The arrow points to the finish. Each speed boost works once.
- **Finals Drive** combines driving and running. Steer in the indicated direction as each turn approaches. Hold the brake in the orange drop-off zone to get out automatically, then run to the exam doors. The timer continues until you reach the entrance.

In St. George Rush and while driving in Finals Drive, **R** resets your position at a cost of two seconds. See the [course notes](docs/after-rain.md) for details on the routes and simulation.

## Scores and sharing

On the hosted game, posting a time is optional. A published entry shows your nickname, distance and time. Removing it leaves your personal record intact. The offline build keeps personal times in the browser. The local development server has a separate leaderboard.

A shared link can select a language with `lang`, a [map location](src/city/places.js) with `place`, a [race](src/tracks.js) with `track` or a lighting setting with `time=night`. For example, [Front Campus at night](https://augz.ai/uoft?lang=en&place=LAWN&time=night) opens in free roam. A valid place takes precedence over a track.

The campus is a game reconstruction. Use official maps and signs for real-world directions and accessibility information.
