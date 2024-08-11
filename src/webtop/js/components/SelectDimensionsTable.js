/**
 * Created by idas on 2016/8/9.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import VTable from '../components/VTable';
import SelectPointsForm from '../components/SelectPointsForm';
import LoadingControl from 'LoadingControl';

import * as modelApi from '../apis/modelApi';
import * as objectUtility from '../utilities/objectUtility';

class SelectDimensionsTable extends Component {
    constructor(props) {
        super(props);
        this.state = {
            selectedRowKeys: [],
            firstIndex: null,
            secondIndex: null,
            firstVisible: false,
            secondVisible: false,
            firstDimensions: null,
            secondDimensions: null,
            dimensions: null,
            isFirstDimensionsLoading: false,
            isSecondDimensionsLoading: false,
        };
    }

    render() {
        const { lang, firstPartId, secondPartId } = this.props;
        const { secondVisible, firstVisible, dimensions, isFirstDimensionsLoading, isSecondDimensionsLoading } = this.state;

        const pointColumns = [
            {
                key: 1,
                title: lang.pointOfPartOne,
                dataIndex: 'firstDimensionCode',
                width: 120,
                onDbClick: (data, index) => {
                    this.handleSwitchFirstDimension(data, index);
                },
            },
            {
                key: 2,
                title: lang.pointOfPartTwo,
                dataIndex: 'secondDimensionCode',
                width: 120,
                onDbClick: (data, index) => {
                    this.handleSwitchSecondDimension(data, index);
                },
            },
        ];
        const pointDataSource = dimensions || [];
        const pointRowSelection = {
            onChange: this.getPointIdsList.bind(this),
        };

        const divStyle = {
            margin: '-10px',
            backgroundColor: '#ffffff',
            border: '1px solid #d9d9d9',
        };

        const isDimensionsLoading = isFirstDimensionsLoading || isSecondDimensionsLoading;

        return (
            <div style={divStyle}>
                {isDimensionsLoading ? (
                    <LoadingControl isLoading={isDimensionsLoading} style={{ height: 244 }} />
                ) : (
                    <VTable rowSelection={pointRowSelection} columns={pointColumns} dataSource={pointDataSource} />
                )}
                <SelectPointsForm
                    visible={firstVisible}
                    onCancel={this.handleShowOrHideFirstModal.bind(this)}
                    partId={firstPartId}
                    onSelect={this.handleSelectedFirstDimensions.bind(this)}
                />
                <SelectPointsForm
                    visible={secondVisible}
                    onCancel={this.handleShowOrHideSecondModal.bind(this)}
                    partId={secondPartId}
                    onSelect={this.handleSelectedSecondDimensions.bind(this)}
                />
            </div>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        this.getFirstDimensions();
        this.getSecondDimensions();
    }

    shouldComponentUpdate(nextProps, nextState) {
        return (
            nextProps.firstPartId != this.props.firstPartId ||
            nextProps.secondPartId != this.props.secondPartId ||
            nextState.firstIndex != this.state.firstIndex ||
            nextState.secondIndex != this.state.secondIndex ||
            nextState.firstVisible != this.state.firstVisible ||
            nextState.isFirstDimensionsLoading != this.state.isFirstDimensionsLoading ||
            nextState.secondVisible != this.state.secondVisible ||
            nextState.isSecondDimensionsLoading != this.state.isSecondDimensionsLoading ||
            nextState.dimensions != this.state.dimensions
        );
    }

    componentDidUpdate(nextProps) {
        const { firstPartId, secondPartId } = nextProps;
        if (firstPartId != this.props.firstPartId) {
            this.getFirstDimensions();
        }
        if (secondPartId != this.props.secondPartId) {
            this.getSecondDimensions();
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    getFirstDimensions() {
        const { firstPartId } = this.props;
        const { isFirstDimensionsLoading } = this.state;
        if (firstPartId && !isFirstDimensionsLoading) {
            this.setState(
                {
                    isFirstDimensionsLoading: true,
                },
                () => {
                    modelApi
                        .getModelDetail({ modelId: firstPartId })
                        .then(({ request, body }) => {
                            body.model.dimensions = objectUtility.tableToObjectArray(body.model.dimensions);
                            if (this.isMountedFlag) {
                                const { secondDimensions } = this.state;
                                body.model && this.trimDimensionsList(body.model.dimensions, secondDimensions);
                                this.setState({
                                    firstDimensions: body.model && body.model.dimensions,
                                    isFirstDimensionsLoading: false,
                                });
                            }
                        })
                        .catch((err) => {
                            if (this.isMountedFlag) {
                                this.setState({
                                    isFirstDimensionsLoading: false,
                                });
                                this.props.setError(err);
                            }
                        });
                },
            );
        }
    }

    getSecondDimensions() {
        const { secondPartId } = this.props;
        const { isSecondDimensionsLoading } = this.state;
        if (secondPartId && !isSecondDimensionsLoading) {
            this.setState(
                {
                    isSecondDimensionsLoading: true,
                },
                () => {
                    modelApi
                        .getModelDetail({ modelId: secondPartId })
                        .then(({ request, body }) => {
                            body.model.dimensions = objectUtility.tableToObjectArray(body.model.dimensions);
                            if (this.isMountedFlag) {
                                const { firstDimensions } = this.state;
                                body.model && this.trimDimensionsList(firstDimensions, body.model.dimensions);
                                this.setState({
                                    secondDimensions: body.model && body.model.dimensions,
                                    isSecondDimensionsLoading: false,
                                });
                            }
                        })
                        .catch((err) => {
                            if (this.isMountedFlag) {
                                this.setState({
                                    isSecondDimensionsLoading: false,
                                });
                                this.props.setError(err);
                            }
                        });
                },
            );
        }
    }

    handleSelectedFirstDimensions(selectedKeys, rows = []) {
        const obj = rows[0] || {};
        const { dimensions, firstIndex, selectedRowKeys } = this.state;
        if (dimensions && (firstIndex || firstIndex == 0)) {
            const data = [].concat(dimensions),
                keysData = [].concat(selectedRowKeys);
            const sampleKey = data[firstIndex].key;
            const keys = sampleKey.split('_');
            let key = '';
            if (keys.length == 2) {
                if (keys[0] == 'firstDimension') {
                    key = `firstDimension_${obj.id}`;
                } else if (keys[0] == 'secondDimension') {
                    key = `firstDimension_${obj.id}_secondDimension_${keys[1]}`;
                }
            } else if (keys.length == 4) {
                key = `firstDimension_${obj.id}_secondDimension_${keys[3]}`;
            }
            const selectedKeyIndex = keysData.indexOf(data[firstIndex].key);
            if (selectedKeyIndex != -1) {
                keysData[selectedKeyIndex] = key;
            }
            data[firstIndex].key = key;
            data[firstIndex].firstDimensionCode = obj.code;
            this.setState(
                {
                    firstVisible: false,
                    selectedRowKeys: keysData,
                    dimensions: data,
                },
                () => {
                    const { onChange } = this.props;
                    if (onChange) {
                        const dimensionMappings = this.trimDimensionIdsList(keysData);
                        onChange(dimensionMappings);
                    }
                },
            );
        }
    }

    handleSelectedSecondDimensions(selectedKeys, rows = []) {
        const obj = rows[0] || {};
        const { dimensions, secondIndex, selectedRowKeys } = this.state;
        if (dimensions && (secondIndex || secondIndex == 0)) {
            const data = [].concat(dimensions),
                keysData = [].concat(selectedRowKeys);
            const sampleKey = data[secondIndex].key;
            const keys = sampleKey.split('_');
            let key = '';
            if (keys.length == 2) {
                if (keys[0] == 'secondDimension') {
                    key = `secondDimension_${obj.id}`;
                } else if (keys[0] == 'firstDimension') {
                    key = `firstDimension_${keys[1]}_secondDimension_${obj.id}`;
                }
            } else if (keys.length == 4) {
                key = `firstDimension_${keys[3]}_secondDimension_${obj.id}`;
            }
            const selectedKeyIndex = keysData.indexOf(data[secondIndex].key);
            if (selectedKeyIndex != -1) {
                keysData[selectedKeyIndex] = key;
            }
            data[secondIndex].key = key;
            data[secondIndex].secondDimensionCode = obj.code;
            this.setState(
                {
                    secondVisible: false,
                    selectedRowKeys: keysData,
                    dimensions: data,
                },
                () => {
                    const { onChange } = this.props;
                    if (onChange) {
                        const dimensionMappings = this.trimDimensionIdsList(keysData);
                        onChange(dimensionMappings);
                    }
                },
            );
        }
    }

    handleSwitchFirstDimension(data, index) {
        this.setState({
            firstIndex: index,
            firstVisible: true,
        });
    }

    handleSwitchSecondDimension(data, index) {
        this.setState({
            secondIndex: index,
            secondVisible: true,
        });
    }

    handleShowOrHideFirstModal() {
        this.setState({
            firstVisible: false,
        });
    }

    handleShowOrHideSecondModal() {
        this.setState({
            secondVisible: false,
        });
    }

    getPointIdsList(keys) {
        const { onChange } = this.props;
        this.setState(
            {
                selectedRowKeys: keys,
            },
            () => {
                if (onChange) {
                    const dimensionMappings = this.trimDimensionIdsList(keys);
                    onChange(dimensionMappings);
                }
            },
        );
    }

    trimDimensionsList(firstDimensions, secondDimensions) {
        let equalDimensions = [],
            firstNoEqual = [],
            secondNoEqual = [];
        let secondDimensionJson = {};
        let equalDimensionCodes = [];
        secondDimensions &&
            secondDimensions.forEach((secondItem) => {
                const dimensionCode = secondItem.code;
                if (dimensionCode != null) {
                    secondDimensionJson['dimension_' + dimensionCode] = {
                        id: secondItem.id,
                        code: dimensionCode,
                    };
                }
            });
        if (firstDimensions && firstDimensions.length) {
            firstDimensions.forEach((firstItem) => {
                let firstIsAdd = true;
                const firstDimensionId = firstItem.id;
                const firstDimensionCode = firstItem.code;
                let objTwo = {
                    key: `firstDimension_${firstDimensionId}`,
                    firstDimensionCode: firstDimensionCode,
                };
                const equalCodeDimension = secondDimensionJson['dimension_' + firstDimensionCode];
                if (equalCodeDimension) {
                    firstIsAdd = false;
                    equalDimensionCodes.push(firstDimensionCode);
                    let objOne = {
                        key: `firstDimension_${firstDimensionId}_secondDimension_${equalCodeDimension.id}`,
                        firstDimensionCode: firstDimensionCode,
                        secondDimensionCode: equalCodeDimension.code,
                    };
                    equalDimensions.push(objOne);
                }
                if (firstIsAdd) {
                    firstNoEqual.push(objTwo);
                }
            });
        }
        secondDimensions &&
            secondDimensions.forEach((item) => {
                const code = item.code;
                if (equalDimensionCodes.indexOf(code) == -1) {
                    let secondObj = {
                        key: `secondDimension_${item.id}`,
                        secondDimensionCode: code,
                    };
                    secondNoEqual.push(secondObj);
                }
            });
        let dimensionsList1 = equalDimensions.concat(firstNoEqual);
        let dimensionsList2 = dimensionsList1.concat(secondNoEqual);
        this.setState({
            dimensions: dimensionsList2,
        });
    }

    trimDimensionIdsList(keys) {
        let dimensionMappings = [];
        if (keys && keys.length) {
            keys.forEach((dimension) => {
                let keys = dimension.split('_');
                let dimensionIdObj3 = {};
                if (keys.length == 4) {
                    dimensionIdObj3 = {
                        dimensionId1: keys[1],
                        dimensionId2: keys[3],
                    };
                } else if (keys.length == 2) {
                    if (keys[0] == 'firstDimension') {
                        dimensionIdObj3.dimensionId1 = keys[1];
                    } else if (keys[0] == 'secondDimension') {
                        dimensionIdObj3.dimensionId2 = keys[1];
                    }
                }
                dimensionMappings.push(dimensionIdObj3);
            });
        }
        return dimensionMappings;
    }
}

export default reduxUtility.connectComponent({
    component: SelectDimensionsTable,
    stateProps: ['lang'],
    actionProps: ['setError'],
});
