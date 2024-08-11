/**
 * Created by benyue.liu on 2016/8/30.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Button, message, Input, Modal, Table } from 'antd';

import { importDimensions } from '../apis/dimensionsApi';

import ModalControl from './ModalControl';

class LeadDimensionsMessage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            dimensions: [],
            dataSource: [],
            fileName: '',
        };
    }

    render() {
        const { lang, visible, partId } = this.props;
        const { fileName, dataSource } = this.state;
        const actionUrl = `/Import/DimensionsPreview?modelId=${partId}&callback=parent.__callback`;
        const columns = [
            {
                title: lang.monitoringName,
                dataIndex: 'code',
                width: 120,
            },
            {
                title: lang.theoreticalValue,
                dataIndex: 'Nominal',
                width: 100,
            },
            {
                title: 'UT',
                dataIndex: 'TrendUpper',
                width: 80,
            },
            {
                title: 'LT',
                dataIndex: 'TrendLower',
                width: 80,
            },
            {
                title: 'US',
                dataIndex: 'SpecUpper',
                width: 80,
            },
            {
                title: 'LS',
                dataIndex: 'SpecLower',
                width: 80,
            },
            {
                title: 'UR',
                dataIndex: 'RejectUpper',
                width: 80,
            },
            {
                title: 'LR',
                dataIndex: 'RejectLower',
                width: 80,
            },
            {
                title: lang.cpUpperLimit,
                dataIndex: 'CpUpper',
                width: 80,
            },
            {
                title: lang.cpLowerLimit,
                dataIndex: 'CpLower',
                width: 80,
            },
            {
                title: lang.cpkUpperLimit,
                dataIndex: 'CpkUpper',
                width: 80,
            },
            {
                title: lang.cpkLowerLimit,
                dataIndex: 'CpkLower',
                width: 80,
            },
            {
                title: lang.sixUpperLimit,
                dataIndex: 'SixSigmaUpper',
                width: 80,
            },
            {
                title: lang.sixLowerLimit,
                dataIndex: 'SixSigmaLower',
                width: 80,
            },
            {
                title: lang.dimensionLevel,
                dataIndex: 'Level',
                width: 80,
            },
            {
                title: lang.monitoringDescription,
                dataIndex: 'description',
                width: 200,
            },
        ];
        const pagination = {
            total: dataSource.length,
            pageSize: 50,
        };
        let uploadBtnStatues = true;
        if (fileName) {
            uploadBtnStatues = false;
        }
        let tableParams = {
            columns: columns,
            dataSource: [],
            scroll: { x: 1460 },
        };
        if (dataSource && dataSource.length) {
            tableParams = {
                columns: columns,
                dataSource: dataSource,
                scroll: { x: 1460, y: 400 },
                pagination: pagination,
            };
        }
        return (
            <ModalControl
                maskClosable={false}
                title={lang.leadMonitoringMessage}
                visible={visible}
                onOk={this.handleLeadDimensionsMessageOk.bind(this)}
                onCancel={this.handleLeadDimensionsMessageCancel.bind(this)}
            >
                <div className="v-lead-dimension-modal">
                    <ul className="v-select-lead-file">
                        <li>1.{lang.chooseLeadFile}</li>
                        <li>
                            <form
                                method="post"
                                encType="multipart/form-data"
                                target="dimensionsImportTarget"
                                onSubmit={this.handleSubmitDimensionsFile.bind(this)}
                                action={actionUrl}
                            >
                                <input type="file" name="file" onChange={this.handleSeleteFileChange.bind(this)} />
                                <input type="submit" disabled={uploadBtnStatues} />
                                <input className="ant-input" disabled="true" placeholder={lang.selectFile} value={fileName} />
                                <Button className="v-upload-file-btn" disabled={uploadBtnStatues}>
                                    {lang.uploadFile}
                                </Button>
                            </form>
                            <iframe name="dimensionsImportTarget" style={{ display: 'none' }}></iframe>
                        </li>
                    </ul>
                    <div className="v-lead-dimension-title">2.{lang.leadMessagePreview}</div>
                    <div className="v-lead-dimension-list">
                        <Table {...tableParams} size="middle" />
                    </div>
                </div>
            </ModalControl>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
    }

    componentWillReceiveProps(nextProps) {
        if (nextProps.visible != this.props.visible && nextProps.visible) {
            this.setState({
                dimensions: [],
                dataSource: [],
                fileName: '',
            });
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handleSubmitDimensionsFile() {
        window.__callback = (data) => {
            if (this.isMountedFlag) {
                if (data && data.error) {
                    message.error(data.error, 5);
                    return;
                }
                if (data) {
                    this.trimDimensionsData(data.dimensions);
                }
            }
        };
    }

    handleSeleteFileChange(e) {
        if (e) {
            this.setState({
                fileName: e.target.files[0].name,
            });
        }
    }

    trimDimensionsData(dimensions) {
        let dataSource = [];
        if (dimensions) {
            dimensions.forEach((dimension, index) => {
                let dimensionObj = {
                    key: index,
                    code: dimension.code,
                    description: dimension.description,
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
        this.setState({
            dimensions: dimensions,
            dataSource: dataSource,
        });
    }

    handleLeadDimensionsMessageOk() {
        const { lang, partId, onShowModal, getModelDetailRequest } = this.props;
        const { dimensions } = this.state;
        if (dimensions && dimensions.length) {
            const options = {
                dimensions: dimensions,
                modelId: partId,
            };
            importDimensions(options)
                .then(({ request, body }) => {
                    message.success(lang.importSuccessfully);
                    if (onShowModal) {
                        onShowModal(false);
                    }
                })
                .then(() => {
                    getModelDetailRequest && getModelDetailRequest({ modelId: partId });
                })
                .catch((err) => {
                    this.props.setError(err);
                });
        }
    }

    handleLeadDimensionsMessageCancel() {
        const { onShowModal } = this.props;
        if (onShowModal) {
            onShowModal(false);
        }
    }
}

export default reduxUtility.connectComponent({
    component: LeadDimensionsMessage,
    stateProps: ['lang'],
    actionProps: ['setError', 'getModelDetailRequest'],
});
