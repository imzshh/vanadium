/**
 * Created by benyue.liu on 2016/12/22.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import DateTime from '../utilities/DateTime';

import { Button, message, Select, Table } from 'antd';
const Option = Select.Option;

import { importCycles } from '../apis/cyclesApi';

class ImportSamplesPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            samples: [],
            format: 'Dmo',
            fileName: '',
            isImportingCycles: false,
            isSubmitting: false,
        };
    }

    render() {
        const { lang } = this.props;
        const { fileName, samples, format, isImportingCycles, isSubmitting } = this.state;
        const actionUrl = `/upload/cyclePreview?format=${format}&callback=parent.__callback`;
        const columns = [
            {
                title: lang.monitoringName,
                dataIndex: 'name',
                width: 120,
            },
            {
                title: lang.deviation,
                dataIndex: 'deviation',
                width: 100,
            },
            {
                title: lang.measured,
                dataIndex: 'actual',
                width: 100,
            },
            {
                title: lang.theoreticalValue,
                dataIndex: 'Nominal',
                width: 100,
            },
            {
                title: lang.trendUpperLimit,
                dataIndex: 'TrendUpper',
                width: 100,
            },
            {
                title: lang.trendLowerLimit,
                dataIndex: 'TrendLower',
                width: 100,
            },
            {
                title: lang.specUpperLimit,
                dataIndex: 'SpecUpper',
                width: 100,
            },
            {
                title: lang.specLowerLimit,
                dataIndex: 'SpecLower',
                width: 100,
            },
            {
                title: lang.rejectUpperLimit,
                dataIndex: 'RejectUpper',
                width: 100,
            },
            {
                title: lang.rejectLowerLimit,
                dataIndex: 'RejectLower',
                width: 100,
            },
        ];

        const cycleList = this.parseDimension(samples);

        const uploadBtnStatues = fileName ? false : true;

        return (
            <div className="v-lead-samples-module">
                <ul className="v-select-lead-cycle-file">
                    <li>1.{lang.chooseLeadFile}</li>
                    <li>
                        <form
                            method="post"
                            encType="multipart/form-data"
                            target="samplesImportTarget"
                            onSubmit={this.handleSubmitSamplesFile.bind(this)}
                            action={actionUrl}
                        >
                            <input type="file" name="file" className="v-file-input v-file-hide" onChange={this.handleSelectFileChange.bind(this)} />
                            <input className="ant-input v-show-file-input" disabled="true" placeholder={lang.selectFile} value={fileName} />
                            <Button className="v-file-input">{lang.selectFile}</Button>
                            <Select className="v-sample-format-div" style={{ width: '200px' }} value={format} onChange={this.handleFileTypeChange.bind(this)}>
                                <Option value="Dmo">{lang.measurementFileFormatDmo}</Option>
                                <Option value="VectorOutput">{lang.measurementFileFormatVectorOutput}</Option>
                                <Option value="VectorExport">{lang.measurementFileFormatVectorExport}</Option>
                                <Option value="SaicCmmDmo">{lang.measurementFileFormatSaicCmmDmo}</Option>
                                <Option value="SaicCmmRtf">{lang.measurementFileFormatSaicCmmRtf}</Option>
                                <Option value="SaicOptCsv">{lang.measurementFileFormatSaicOptCsv}</Option>
                                <Option value="SaicOptDmo">{lang.measurementFileFormatSaicOptDmo}</Option>
                                <Option value="SaicZeissRtf">{lang.measurementFileFormatSaicZeissRtf}</Option>
                                <Option value="SaicAntingDualArmBlueOptCsv">{lang.measurementFileFormatSaicAntingDualArmBlueOptCsv}</Option>
                                <Option value="SaicXlsx">SAIC Excel 格式</Option>
                                <Option value="SaicZeissCaligo">SAIC Zeiss Caligo</Option>
                                <Option value="SaicZeissHolosDmo">SAIC Zeiss HOLOS DMO</Option>
                            </Select>
                            <div className="v-upload-sample-btn">
                                <div className="v-toolbar">
                                    <Button disabled={uploadBtnStatues} htmlType="submit" loading={isSubmitting}>
                                        {lang.viewSample}
                                    </Button>
                                    <Button
                                        disabled={samples && samples.length ? false : true}
                                        loading={isImportingCycles}
                                        onClick={this.handleImportSamplesMessageOk.bind(this)}
                                    >
                                        {lang.importSamples}
                                    </Button>
                                </div>
                            </div>
                        </form>
                        <iframe name="samplesImportTarget" style={{ display: 'none' }}></iframe>
                    </li>
                </ul>
                {samples && samples.length ? (
                    <div>
                        <div className="v-lead-sample-title">2.{lang.leadMessagePreview}</div>
                        <div className="v-lead-sample-list">
                            {cycleList &&
                                cycleList.map((item) => {
                                    const dataSource = item.dataSource || [];
                                    const options = {
                                        scroll: { x: true, y: true },
                                        bodyStyle: {
                                            height: `calc(100vh - 450px)`,
                                        },
                                        size: 'middle',
                                        columns: columns,
                                        dataSource: dataSource,
                                        pagination: {
                                            pageSize: 50,
                                            total: dataSource.length,
                                        },
                                    };
                                    return (
                                        <div key={item.key}>
                                            <div className="v-lead-sample-message">
                                                <label>{lang.sampleCode}</label>: {item.sampleCode}
                                                <label style={{ marginLeft: '10px' }}>{lang.measuringTime}</label>: {item.startedAt}
                                            </div>
                                            <Table {...options} />
                                        </div>
                                    );
                                })}
                        </div>
                    </div>
                ) : (
                    ''
                )}
            </div>
        );
    }

    componentDidMount() {
        this.isMountdPageFlag = true;
    }

    componentWillUnmount() {
        this.isMountdPageFlag = false;
    }

    handleSubmitSamplesFile() {
        if (this.state.isSubmitting) {
            return;
        }
        this.setState(
            {
                isSubmitting: true,
            },
            () => {
                window.__callback = (data) => {
                    if (this.isMountdPageFlag) {
                        if (data && data.error) {
                            this.setState({
                                isSubmitting: false,
                            });
                            message.error(data.error, 5);
                            return;
                        }
                        this.trimSamplesData(data && data.cycles);
                    }
                };
            },
        );
    }

    handleFileTypeChange(value) {
        this.setState({
            format: value,
        });
    }

    parseDimension(samples) {
        let cycleList = [];
        if (samples) {
            samples.forEach((sample, i) => {
                const dimensions = sample.metrics;
                let dataSource = [];
                const cycle = {
                    key: i,
                    sampleCode: sample.code,
                    startedAt: sample.startedAt ? DateTime.parse(sample.startedAt).toString() : '',
                };
                if (dimensions && dimensions.length) {
                    dimensions.forEach((item, index) => {
                        const dimension = item.dimension || {};
                        let dimensionObj = {
                            key: i + '_' + index,
                            deviation: item.deviation,
                            actual: item.actual,
                            name: dimension.code,
                        };
                        let tolerances = dimension.tolerances;
                        if (tolerances) {
                            tolerances.forEach((tolerance) => {
                                dimensionObj[tolerance.code] = tolerance.value;
                            });
                        }
                        dataSource.push(dimensionObj);
                    });
                }
                cycle.dataSource = dataSource;
                cycleList.push(cycle);
            });
        }
        return cycleList;
    }

    handleSelectFileChange(e) {
        if (e && e.target && e.target.files[0]) {
            this.setState({
                fileName: e.target.files[0].name,
            });
        }
    }

    trimSamplesData(cycles) {
        const { partId } = this.props.params;
        const samples = [];
        if (partId && cycles && cycles.length) {
            cycles.forEach((cycle) => {
                cycle.modelId = partId;
                samples.push(cycle);
            });
        }
        this.setState({
            samples: samples,
            isSubmitting: false,
        });
    }

    handleImportSamplesMessageOk() {
        const { lang, setError } = this.props;
        const { samples, format, isImportingCycles } = this.state;
        if (isImportingCycles) {
            return;
        }
        if (samples && samples.length) {
            const options = {
                cycles: samples,
                dataFormat: format,
            };
            this.setState(
                {
                    isImportingCycles: true,
                },
                () => {
                    importCycles(options)
                        .then(({ request, body }) => {
                            if (this.isMountdPageFlag) {
                                this.setState({
                                    isImportingCycles: false,
                                });
                                message.success(lang.importSuccessfully);
                            }
                        })
                        .catch((err) => {
                            if (this.isMountdPageFlag) {
                                this.setState({
                                    isImportingCycles: false,
                                });
                                setError(err);
                            }
                        });
                },
            );
        }
    }
}

export default reduxUtility.connectComponent({
    component: ImportSamplesPage,
    stateProps: ['lang'],
    actionProps: ['setError'],
});
