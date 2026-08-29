# Authentication boundary

Guest mode is the current default and stores progress on the device. Future authenticated profiles should live behind this boundary and depend on the `ProfileRepository` contract rather than changing mini-game modules.
