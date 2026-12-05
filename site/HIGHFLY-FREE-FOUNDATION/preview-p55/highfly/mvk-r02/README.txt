Medieval Village Kit - Godot 4.7 (.NET)
=======================================

The kit as a ready-to-open Godot project: about 1,470 stylised medieval models (village, harbour,
interiors, dungeons, caves) imported with their colliders, materials and data, 20 built levels linked
into one example world, two outdoor maps, 49 ready-made buildings, and the kit's systems in C#: the camera with walls
and roofs that open round the player, click to move, travel between levels, fires, the room / cave /
dungeon / sewer / house generators, chained maps, outdoor maps from a layout (terrain, grass, forest,
the sea) and the cave shroud. The same kit as the Unity package, ported to Godot.

Needs
- Godot 4.7 with .NET (the "Godot Engine - .NET" download, not the standard one). Made with 4.7.2.
- The .NET 10 SDK (https://dotnet.microsoft.com/download): Godot builds the C# with it.
- Tested on Windows (Direct3D 12). Other platforms are untested.

Open it
1. Godot 4.7 .NET > Import > pick MedievalVillageKit_Godot/project.godot > Import & Edit (or pick
   the downloaded zip itself: Godot unpacks it into the folder you choose).
   The first open imports every model and texture: several minutes. The C# comes built, so the
   pieces import with their colliders straight away.
2. Press the Build button (top right; or run "dotnet build" in the folder) once, so the editor
   uses your own build from then on. Godot downloads its C# SDK package from nuget.org the first time.
3. Press F5. The demo menu lists the levels: walk one (WASD, E at a door or stair, Esc back to the
   menu), look through Blender's cameras (Tab) or fly a free camera (F). The outdoor maps at the
   end of the list (a hamlet in a forest, a harbour) were built from the example layouts.
4. Walk a level the way a game would: open a level (res://kit/examples/Hamlet.tscn, or one of
   res://kit/layouts/: VK_ValleyTown, VKI_Tavern_F0...) and run Project > Tools > Medieval Kit:
   Walk This Level. Click to walk, click a door to go through; walk behind a house and its walls
   and roof open round you.

What's where
- res://kit/models/: the pieces (.glb), each imported as a KitPiece with its colliders.
- res://kit/layouts/: the built levels with their navmeshes (and catalogue and showcase scenes);
  res://kit/structures/: the 49 ready-made buildings; res://kit/world.tres: the example world (which level leads where).
- res://kit/examples/: the outdoor maps built from addons/medieval_kit/Examples/*_layout.json.
- res://kit_chains/: a sample chain (cave, dungeon, cave streamed as one world; play
  SampleChain_Play.tscn). res://kit_houses/: generated houses and their showcase.
- addons/medieval_kit/: the code (Runtime/, Walker/, Editor/), shaders, effects, and MANUAL.md,
  the manual: how every system works and what a game has to do to use it. Start there.

Things to know
- The addon must stay enabled (Project Settings > Plugins > Medieval Kit): it holds the import
  script and the shader settings the kit's materials need.
- Made to be seen from a top-down game camera.
- Written and tested by an AI coding assistant with automated checks that drive the systems the way
  a player would; nobody has played it by hand in Godot yet (the Unity version is played in the
  author's own game). If something behaves oddly, please say so.
- Same pieces as the Unity package and the FBX zip. Source (Blender Python, the Unity package and
  this addon): https://github.com/danielgruginski/MedievalVillageKit

How it was made: AI-generated. An AI coding assistant (Claude, via Claude Code) wrote the Blender
Python scripts that build every model, texture and level, and the C# and shaders, directed and
reviewed by a person.

Licence: CC0 1.0 (see LICENSE.txt).
