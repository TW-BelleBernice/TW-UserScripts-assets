try {
	const R = 0
	const M = 44
	const F = 40
	TWDB.Updater.check(`${R}.${M}.${F}`)
} catch (error) {
	TWDB.Error.report(error, TWDB.lang._("errors.updater_check_version"))
}
