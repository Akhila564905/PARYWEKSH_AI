import React, { useState, useEffect } from 'react';
import {
  HardHat,
  MapPin,
  CheckCircle2,
  Upload,
  Layers,
  ExternalLink,
  Navigation,
  ShieldAlert,
  LocateFixed,
  Camera
} from 'lucide-react';
import { apiRequest } from '../api/client';

// Location settings for the worker dashboard.
const LOCATION_TOLERANCE_METERS = 100;
const MAX_GPS_ACCURACY_METERS = 200;

export default function WorkerDashboard({ user, token }) {
  const [activeTab, setActiveTab] = useState('tasks');
  const [tasks, setTasks] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [afterImage, setAfterImage] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const [currentLocation, setCurrentLocation] = useState(null);
  const [geoLocating, setGeoLocating] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [distanceMeters, setDistanceMeters] = useState(null);

  const [segregation, setSegregation] = useState({
    wet_kg: 12.5,
    dry_kg: 8.0,
    plastic_kg: 5.0,
    paper_kg: 3.5,
    glass_kg: 2.0,
    metal_kg: 1.5,
    hazardous_kg: 0.5,
    ewaste_kg: 0.0
  });

  const [segMsg, setSegMsg] = useState('');

  useEffect(() => {
    fetchWorkerTasks();
  }, []);

  // Calculate distance between two GPS coordinates in metres.
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const toRadians = (degrees) => degrees * (Math.PI / 180);
    const earthRadius = 6371000;

    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);

    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRadians(lat1)) *
        Math.cos(toRadians(lat2)) *
        Math.sin(dLon / 2) ** 2;

    const safeA = Math.min(1, Math.max(0, a));

    return (
      earthRadius *
      2 *
      Math.atan2(Math.sqrt(safeA), Math.sqrt(1 - safeA))
    );
  };

  // Validate task coordinates returned by the backend.
  const getTaskCoordinates = (task) => {
    const latitude = Number(task?.latitude);
    const longitude = Number(task?.longitude);

    if (
      task?.latitude === null ||
      task?.latitude === undefined ||
      task?.longitude === null ||
      task?.longitude === undefined ||
      task?.latitude === '' ||
      task?.longitude === '' ||
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180 ||
      (latitude === 0 && longitude === 0)
    ) {
      return null;
    }

    return { latitude, longitude };
  };

  // Fetch actual assigned tasks from the backend.
  const fetchWorkerTasks = async () => {
    try {
      const data = await apiRequest('/api/worker/tasks');
      const apiTasks = data.tasks || [];

      // Do not add hardcoded demo coordinates to real assignments.
      setTasks(apiTasks);
    } catch (error) {
      console.error('Unable to fetch worker tasks:', error);
      setStatusMsg(`Unable to load tasks: ${error.message}`);
    }
  };

  // Reset GPS and photo state when opening the completion modal.
  const openCompletionModal = (task) => {
    setSelectedTask(task);
    setAfterImage(null);
    setCurrentLocation(null);
    setDistanceMeters(null);
    setLocationError('');
    setStatusMsg('');
  };

  // Capture the worker's current device location.
  const handleUseCurrentLocation = () => {
    setLocationError('');
    setCurrentLocation(null);
    setDistanceMeters(null);

    if (!navigator.geolocation) {
      setLocationError(
        'GPS is not supported by this browser. Please use a supported browser and device.'
      );
      return;
    }

    setGeoLocating(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;
        const accuracy = position.coords.accuracy;

        const location = {
          latitude,
          longitude,
          accuracy
        };

        setCurrentLocation(location);
        setGeoLocating(false);

        const taskCoordinates = getTaskCoordinates(selectedTask);

        if (!taskCoordinates) {
          setLocationError(
            'This task has no valid assigned GPS coordinates. Contact the administrator.'
          );
          return;
        }

        const distance = calculateDistance(
          taskCoordinates.latitude,
          taskCoordinates.longitude,
          latitude,
          longitude
        );

        setDistanceMeters(distance);

        if (accuracy > MAX_GPS_ACCURACY_METERS) {
          setLocationError(
            `GPS accuracy is approximately ${Math.round(accuracy)} metres, which exceeds the ${MAX_GPS_ACCURACY_METERS}-metre limit. Try again outdoors or near a window.`
          );
        } else if (distance > LOCATION_TOLERANCE_METERS) {
          setLocationError(
            `You are approximately ${Math.round(distance)} metres from the assigned location. You must be within ${LOCATION_TOLERANCE_METERS} metres.`
          );
        } else {
          setLocationError('');
        }
      },
      (error) => {
        setGeoLocating(false);

        if (error.code === error.PERMISSION_DENIED) {
          setLocationError(
            'Location permission was denied. Allow location access in your browser settings and try again.'
          );
        } else if (error.code === error.TIMEOUT) {
          setLocationError(
            'GPS acquisition timed out. Please try again with a better GPS signal.'
          );
        } else {
          setLocationError(
            'Unable to acquire your current location. Enable device location services and try again.'
          );
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 0
      }
    );
  };

  // Check distance and reported GPS accuracy.
  const taskCoordinatesMatch = () => {
    if (
      !selectedTask ||
      !currentLocation ||
      distanceMeters === null
    ) {
      return false;
    }

    const taskCoordinates = getTaskCoordinates(selectedTask);

    if (!taskCoordinates) {
      return false;
    }

    return (
      Number.isFinite(currentLocation.accuracy) &&
      currentLocation.accuracy <= MAX_GPS_ACCURACY_METERS &&
      distanceMeters <= LOCATION_TOLERANCE_METERS
    );
  };

  const canCompleteTask =
    Boolean(afterImage) &&
    taskCoordinatesMatch() &&
    !updatingStatus &&
    !geoLocating;

  // Update task status and upload cleaning evidence.
  const handleUpdateTask = async (taskId, newStatus) => {
    setStatusMsg('');

    if (newStatus === 'COMPLETED') {
      if (!afterImage) {
        setStatusMsg('Please upload the cleaned-site photo first.');
        return;
      }

      if (!taskCoordinatesMatch()) {
        setStatusMsg(
          'Task completion denied. Capture a valid GPS location within the allowed distance of the assigned site.'
        );
        return;
      }
    }

    setUpdatingStatus(true);

    try {
      const formData = new FormData();

      formData.append('assignment_id', String(taskId));
      formData.append('status', newStatus);

      if (afterImage) {
        formData.append('after_image', afterImage);
      }

      if (newStatus === 'COMPLETED') {
        formData.append(
          'latitude',
          String(currentLocation.latitude)
        );

        formData.append(
          'longitude',
          String(currentLocation.longitude)
        );

        formData.append(
          'gps_accuracy',
          String(currentLocation.accuracy)
        );
      }

      const data = await apiRequest(
        '/api/worker/update-status',
        {
          method: 'POST',
          body: formData
        }
      );

      setStatusMsg(
        data.message || `Task status updated to ${newStatus}.`
      );

      setSelectedTask(null);
      setAfterImage(null);
      setCurrentLocation(null);
      setDistanceMeters(null);
      setLocationError('');

      await fetchWorkerTasks();
    } catch (error) {
      console.error('Unable to update task:', error);
      setStatusMsg(`ERROR: ${error.message}`);
    } finally {
      setUpdatingStatus(false);
    }
  };

  // Record waste segregation quantities.
  const handleLogSegregation = async (event) => {
    event.preventDefault();
    setSegMsg('');

    try {
      const data = await apiRequest(
        '/api/worker/log-segregation',
        {
          method: 'POST',
          body: JSON.stringify(segregation)
        }
      );

      setSegMsg(
        data.message || 'Waste segregation logged successfully.'
      );
    } catch (error) {
      console.error('Segregation logging error:', error);
      setSegMsg(`Error logging segregation: ${error.message}`);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">

      {/* HEADER */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 glass-panel p-6 border-cyan-500/30">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-bold uppercase mb-2">
            <HardHat className="w-4 h-4" />
            Municipal Worker Portal
          </div>

          <h1 className="text-2xl font-bold text-white font-outfit">
            Welcome, {user?.name || 'Municipal Worker'}
          </h1>

          <p className="text-xs text-slate-400 mt-2">
            Manage cleaning tasks, verify your work location, upload evidence,
            and record waste segregation.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 bg-slate-900/80 p-1.5 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveTab('tasks')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'tasks'
                ? 'bg-cyan-500 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <HardHat className="w-4 h-4" />
            1. Assigned Cleaning Tasks
          </button>

          <button
            onClick={() => setActiveTab('segregation')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'segregation'
                ? 'bg-cyan-500 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-4 h-4" />
            2. Waste Segregation Logger
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 p-4 rounded-xl text-xs font-bold text-center">
          {statusMsg}
        </div>
      )}

      {/* TAB 1: ASSIGNED TASKS */}
      {activeTab === 'tasks' && (
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-white font-outfit flex items-center gap-2">
            <HardHat className="w-5 h-5 text-cyan-400" />
            Active Cleaning Work Orders
          </h2>

          {tasks.length === 0 ? (
            <div className="glass-panel p-10 text-center text-slate-400 text-sm">
              No cleaning tasks are currently available.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {tasks.map((task) => {
                const taskCoordinates = getTaskCoordinates(task);

                return (
                  <div
                    key={task.assignment_id}
                    className="glass-panel p-6 space-y-4 border-slate-800 hover:border-cyan-500/40 relative"
                  >
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3 gap-3">
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase">
                          Complaint Code
                        </span>

                        <h3 className="text-lg font-bold text-white font-mono">
                          {task.complaint_code ||
                            `TASK-${task.assignment_id}`}
                        </h3>
                      </div>

                      <span
                        className={`badge ${
                          task.status === 'COMPLETED'
                            ? 'badge-closed'
                            : 'badge-pending'
                        }`}
                      >
                        {task.status}
                      </span>
                    </div>

                    <div className="space-y-3 text-xs text-slate-300">
                      <div className="flex items-start gap-2 text-white font-semibold">
                        <MapPin className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                        <span>
                          {task.address || 'Address not provided'}
                        </span>
                      </div>

                      {taskCoordinates && (
                        <>
                          <div className="grid grid-cols-2 gap-3">
                            <div className="rounded-lg bg-slate-900 p-3 border border-slate-800">
                              <p className="text-slate-500 mb-1">
                                Latitude
                              </p>
                              <p className="text-cyan-300 font-mono">
                                {taskCoordinates.latitude.toFixed(6)}
                              </p>
                            </div>

                            <div className="rounded-lg bg-slate-900 p-3 border border-slate-800">
                              <p className="text-slate-500 mb-1">
                                Longitude
                              </p>
                              <p className="text-cyan-300 font-mono">
                                {taskCoordinates.longitude.toFixed(6)}
                              </p>
                            </div>
                          </div>

                          <a
                            href={`https://www.google.com/maps/dir/?api=1&destination=${taskCoordinates.latitude},${taskCoordinates.longitude}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-cyan-400 hover:underline text-[11px] font-bold"
                          >
                            <Navigation className="w-3.5 h-3.5" />
                            Navigate to Assigned Location
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </>
                      )}

                      {!taskCoordinates && (
                        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-red-300">
                          <ShieldAlert className="inline w-4 h-4 mr-1" />
                          This task has no valid GPS coordinates. Contact
                          the administrator before attempting completion.
                        </div>
                      )}

                      <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 space-y-1 mt-2">
                        <p className="text-slate-400 font-medium">
                          Instructions:
                        </p>
                        <p className="text-slate-200">
                          {task.instructions || 'No additional instructions.'}
                        </p>
                        <p className="text-amber-400 text-[11px] font-bold pt-1">
                          Deadline: {task.deadline || 'Not specified'}
                        </p>
                      </div>
                    </div>

                    {task.status !== 'COMPLETED' ? (
                      <div className="flex gap-3 pt-2">
                        {task.status === 'ASSIGNED' && (
                          <button
                            onClick={() =>
                              handleUpdateTask(
                                task.assignment_id,
                                'IN_PROGRESS'
                              )
                            }
                            className="w-full btn-primary py-2.5 justify-center text-xs"
                          >
                            START CLEANING TASK
                          </button>
                        )}

                        {task.status === 'IN_PROGRESS' && (
                          <button
                            onClick={() => openCompletionModal(task)}
                            className="w-full btn-success py-2.5 justify-center text-xs"
                          >
                            <Upload className="w-4 h-4" />
                            UPLOAD CLEANED PHOTO & MARK COMPLETE
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="text-center py-3 bg-emerald-500/10 text-emerald-400 font-bold rounded-xl text-xs border border-emerald-500/30">
                        <CheckCircle2 className="inline w-4 h-4 mr-1" />
                        Cleaning Complete
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: WASTE SEGREGATION LOGGER */}
      {activeTab === 'segregation' && (
        <div className="max-w-2xl mx-auto glass-panel p-8 space-y-6">
          <h2 className="text-xl font-bold text-white font-outfit flex items-center gap-2">
            <Layers className="w-5 h-5 text-emerald-400" />
            Log Collected Waste Quantities (kg)
          </h2>

          {segMsg && (
            <div className="bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 p-4 rounded-xl text-xs font-bold">
              {segMsg}
            </div>
          )}

          <form onSubmit={handleLogSegregation} className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-xs">
              {[
                ['wet_kg', 'Wet / Organic Waste (kg)', 'text-cyan-300'],
                ['dry_kg', 'Dry Recyclable Waste (kg)', 'text-cyan-300'],
                ['plastic_kg', 'Plastic Bottles & Packages (kg)', 'text-emerald-400'],
                ['paper_kg', 'Paper & Cardboard (kg)', 'text-emerald-400'],
                ['glass_kg', 'Glass Waste (kg)', 'text-amber-400'],
                ['metal_kg', 'Metal Cans & Foil (kg)', 'text-amber-400'],
                ['hazardous_kg', 'Hazardous Waste (kg)', 'text-red-400'],
                ['ewaste_kg', 'E-Waste (kg)', 'text-purple-400']
              ].map(([key, label, color]) => (
                <div className="form-group" key={key}>
                  <label>{label}</label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    className={`form-control font-bold ${color}`}
                    value={segregation[key]}
                    onChange={(e) =>
                      setSegregation({
                        ...segregation,
                        [key]: e.target.value
                      })
                    }
                  />
                </div>
              ))}
            </div>

            <button
              type="submit"
              className="w-full btn-primary py-3 justify-center text-sm font-bold bg-gradient-to-r from-emerald-500 to-teal-500 border-none"
            >
              LOG SEGREGATION IN DATABASE
            </button>
          </form>
        </div>
      )}

      {/* COMPLETE TASK MODAL */}
      {selectedTask && (
        <div className="modal-overlay">
          <div className="modal-content max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 mb-3">
              <div>
                <h3 className="text-xl font-bold text-white font-outfit">
                  Verify Cleaning Completion
                </h3>

                <p className="text-xs text-slate-400 mt-2">
                  Complaint ID:{' '}
                  <code className="text-cyan-400 font-bold">
                    {selectedTask.complaint_code}
                  </code>
                </p>
              </div>

              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center shrink-0">
                <ShieldAlert className="w-5 h-5 text-cyan-400" />
              </div>
            </div>

            <div className="space-y-5 mt-5">

              {/* PHOTO UPLOAD */}
              <div className="form-group">
                <label>Cleaned Site Photo *</label>

                <div className="mt-2 rounded-xl border border-dashed border-slate-600 bg-slate-900/60 p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <Camera className="w-5 h-5 text-cyan-400" />
                    <p className="text-xs text-slate-300">
                      Upload a photo showing the completed cleaning at the
                      assigned location.
                    </p>
                  </div>

                  <input
                    type="file"
                    accept="image/*"
                    className="form-control text-xs"
                    onChange={(event) => {
                      setAfterImage(event.target.files?.[0] || null);
                      setStatusMsg('');
                    }}
                  />

                  {afterImage && (
                    <p className="mt-2 text-xs text-emerald-400 break-all">
                      Selected: {afterImage.name}
                    </p>
                  )}
                </div>
              </div>

              {/* ASSIGNED LOCATION */}
              <div className="rounded-xl border border-slate-700 bg-slate-900/60 p-4 space-y-3">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-cyan-400" />
                  Assigned Cleaning Location
                </h4>

                <p className="text-xs text-slate-400">
                  {selectedTask.address || 'Address not provided'}
                </p>

                {getTaskCoordinates(selectedTask) ? (
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block mb-1 text-slate-400">
                        Assigned Latitude
                      </label>
                      <input
                        type="text"
                        readOnly
                        className="form-control text-xs"
                        value={getTaskCoordinates(selectedTask).latitude.toFixed(6)}
                      />
                    </div>

                    <div>
                      <label className="block mb-1 text-slate-400">
                        Assigned Longitude
                      </label>
                      <input
                        type="text"
                        readOnly
                        className="form-control text-xs"
                        value={getTaskCoordinates(selectedTask).longitude.toFixed(6)}
                      />
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-red-400">
                    Assigned GPS coordinates are missing or invalid.
                    Completion cannot be verified.
                  </p>
                )}
              </div>

              {/* WORKER GPS */}
              <div className="rounded-xl border border-slate-700 bg-slate-900/60 p-4 space-y-3">
                <div className="flex flex-wrap justify-between items-center gap-3">
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <LocateFixed className="w-4 h-4 text-cyan-400" />
                    Your Current Location
                  </h4>

                  <button
                    type="button"
                    onClick={handleUseCurrentLocation}
                    disabled={geoLocating || updatingStatus}
                    className="inline-flex items-center gap-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 px-3 py-2 text-xs font-bold text-cyan-300 hover:bg-cyan-500/20 disabled:opacity-50"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    {geoLocating
                      ? 'Acquiring GPS...'
                      : 'USE CURRENT LOCATION'}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block mb-1 text-slate-400">
                      Latitude
                    </label>
                    <input
                      type="text"
                      readOnly
                      className="form-control text-xs"
                      placeholder="Waiting for GPS..."
                      value={
                        currentLocation
                          ? currentLocation.latitude.toFixed(6)
                          : ''
                      }
                    />
                  </div>

                  <div>
                    <label className="block mb-1 text-slate-400">
                      Longitude
                    </label>
                    <input
                      type="text"
                      readOnly
                      className="form-control text-xs"
                      placeholder="Waiting for GPS..."
                      value={
                        currentLocation
                          ? currentLocation.longitude.toFixed(6)
                          : ''
                      }
                    />
                  </div>
                </div>

                {currentLocation && (
                  <div className="text-[11px] text-slate-400">
                    GPS accuracy: approximately{' '}
                    {Math.round(currentLocation.accuracy)} metres
                  </div>
                )}

                {currentLocation && (
                  <a
                    href={`https://www.google.com/maps?q=${currentLocation.latitude},${currentLocation.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-cyan-400 hover:underline text-xs font-bold"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    View Your Location on Google Maps
                  </a>
                )}

                {distanceMeters !== null && (
                  <div
                    className={`rounded-lg p-3 text-xs font-semibold border ${
                      taskCoordinatesMatch()
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                        : 'bg-red-500/10 border-red-500/30 text-red-300'
                    }`}
                  >
                    {taskCoordinatesMatch() ? (
                      <>
                        <CheckCircle2 className="inline w-4 h-4 mr-1" />
                        Location check passed. Distance from assigned site:{' '}
                        {Math.round(distanceMeters)} metres.
                      </>
                    ) : (
                      <>
                        <ShieldAlert className="inline w-4 h-4 mr-1" />
                        Location not verified. Distance:{' '}
                        {Math.round(distanceMeters)} metres. Maximum distance:{' '}
                        {LOCATION_TOLERANCE_METERS} metres; maximum reported
                        GPS accuracy: {MAX_GPS_ACCURACY_METERS} metres.
                      </>
                    )}
                  </div>
                )}

                {locationError && (
                  <div className="rounded-lg p-3 text-xs bg-amber-500/10 border border-amber-500/30 text-amber-300">
                    {locationError}
                  </div>
                )}
              </div>

              {/* COMPLETION RULES */}
              <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-3 text-xs text-slate-400 space-y-2">
                <p className="font-bold text-white">
                  Completion Requirements
                </p>

                <p className={afterImage ? 'text-emerald-400' : ''}>
                  {afterImage ? '✓' : '○'} Cleaned-site photo uploaded
                </p>

                <p className={taskCoordinatesMatch() ? 'text-emerald-400' : ''}>
                  {taskCoordinatesMatch() ? '✓' : '○'} GPS check passed within{' '}
                  {LOCATION_TOLERANCE_METERS} metres
                </p>

                <p>
                  Maximum reported GPS accuracy: {MAX_GPS_ACCURACY_METERS} metres.
                </p>
              </div>

              {/* ACTIONS */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTask(null);
                    setAfterImage(null);
                    setCurrentLocation(null);
                    setDistanceMeters(null);
                    setLocationError('');
                  }}
                  disabled={updatingStatus}
                  className="sm:w-1/2 btn-secondary justify-center text-xs"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleUpdateTask(
                      selectedTask.assignment_id,
                      'COMPLETED'
                    )
                  }
                  disabled={!canCompleteTask}
                  title={
                    !afterImage
                      ? 'Upload the cleaned-site photo first'
                      : !taskCoordinatesMatch()
                        ? 'Capture a valid GPS location near the assigned site'
                        : 'Mark the cleaning task complete'
                  }
                  className={`sm:w-1/2 justify-center text-xs py-3 rounded-xl font-bold flex items-center gap-2 ${
                    canCompleteTask
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:opacity-90'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {updatingStatus
                    ? 'Verifying...'
                    : 'MARK TASK COMPLETE'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

