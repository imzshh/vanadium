/**
 * Created by benyue.liu on 2016/5/20.
 */
import React, { Component } from 'react';
import { Link } from 'react-router';
import * as apiUtility from '../utilities/apiUtility';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';

import { Table, Spin, Input, message } from 'antd';

import { listMonitoringLevels } from '../apis/monitoringLevelApi';

class MonitoringManagementTable extends Component {
    constructor(props) {
        super(props);
        this.state = {
            selectedKey: '',
            monitoringLevels: [],
        };
    }

    render() {
        let { lang, parts, queryValue, regionCondition } = this.props;
        let { partId, regionId } = this.props.params || {};
        let dimensions = null;
        let regions = null;
        const part = parts && partId && parts.getById(partId);
        if (part) {
            dimensions = part.get('dimensions');
            regions = part.get('regions');
        }
        if (!dimensions) {
            return (
                <div className="v-init-loading">
                    {lang.pleaseWaitLoadingData} <Spin />
                </div>
            );
        }
        let dataSource = [];
        if (regionCondition != '') {
            regionId = regionCondition;
        }

        if (dimensions && regions && regionId) {
            dataSource = [];
            regions.forEach((region) => {
                if (regionId && region.get('id') != regionId) {
                    return;
                }
                let dimensionIdsOfRegion = region.get('dimensionIds');
                dimensions.forEach((dimension) => {
                    if (dimensionIdsOfRegion.indexOf(dimension.get('id')) === -1) {
                        return;
                    }
                    if (!this.isMatchQueryCondition(dimension, queryValue)) {
                        return;
                    }
                    let obj = this.handleInteData(dimension);
                    dataSource.push(obj);
                });
            });
        }

        if (!regionId && dimensions) {
            dataSource = [];
            dimensions.forEach((dimension) => {
                if (!this.isMatchQueryCondition(dimension, queryValue)) {
                    return;
                }
                let obj = this.handleInteData(dimension);
                dataSource.push(obj);
            });
        }

        const pagination = {
            pageSize: 50,
            total: dataSource.length,
        };

        let columns = [
            {
                title: lang.monitoringName,
                dataIndex: 'name',
                width: 150,
                render: (text, data, index) => {
                    const search = apiUtility.getSearch();
                    const url = `/parts/${partId}/points/${data.key}/tendency${search}`;
                    return <Link to={url}>{data.name}</Link>;
                },
            },
            {
                title: lang.description,
                dataIndex: 'description',
                width: 200,
            },
            {
                title: lang.theoreticalValue,
                dataIndex: 'nominal',
                width: 150,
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
            {
                title: lang.cpUpperLimit,
                dataIndex: 'CpUpper',
                width: 100,
            },
            {
                title: lang.cpLowerLimit,
                dataIndex: 'CpLower',
                width: 100,
            },
            {
                title: lang.cpkUpperLimit,
                dataIndex: 'CpkUpper',
                width: 100,
            },
            {
                title: lang.cpkLowerLimit,
                dataIndex: 'CpkLower',
                width: 100,
            },
            {
                title: lang.sixUpperLimit,
                dataIndex: 'SixSigmaUpper',
                width: 100,
            },
            {
                title: lang.sixLowerLimit,
                dataIndex: 'SixSigmaLower',
                width: 100,
            },
            {
                title: lang.monitoringLevel,
                dataIndex: 'monitoringLevel',
                width: 200,
            },
        ];
        let tableStyle = {
            height: 'calc(100vh - 255px)',
            minHeight: 300,
        };
        let tableParams = {
            dataSource: [],
            columns: columns,
            scroll: { x: 1900 },
        };
        if (dataSource && dataSource.length) {
            tableParams = {
                dataSource: dataSource,
                columns: columns,
                scroll: { x: 1900, y: tableStyle.height },
                bodyStyle: tableStyle,
                pagination: pagination,
            };
        }
        const rowSelection = {
            onChange: this.props.onRowSelectionChange,
            getCheckboxProps: (record) => ({}),
        };
        return (
            <Table
                {...tableParams}
                rowClassName={this.settingRowStyle.bind(this)}
                rowSelection={rowSelection}
                onRowClick={this.handlerRowClick.bind(this)}
                size="middle"
            />
        );
    }

    componentWillMount() {
        const { data } = this.props;
        listMonitoringLevels()
            .then(({ response, body }) => {
                this.setState({
                    monitoringLevels: body.monitoringLevels,
                });
            })
            .catch((err) => {
                message.error(err.message);
            });
    }

    getQueryFeatures(data) {
        const { queryValue } = this.props;
        if (queryValue) {
            let features = [];
            if (data) {
                data.forEach((item) => {
                    let name = item.name;
                    if (name.indexOf(queryValue.toUpperCase()) != -1) {
                        features.push(item);
                    }
                });
            }
            return features;
        }
        return data;
    }

    isMatchQueryCondition(dimension, query) {
        if (query == null || query === '') {
            return true;
        }

        if (dimension.get('name').toLowerCase().indexOf(query.toLowerCase()) !== -1) {
            return true;
        }

        return false;
    }

    settingRowStyle(value) {
        const { selectedKey } = this.state;
        let className = '';
        if (selectedKey == value.key) {
            className = 'v-table-tr';
        }
        return className;
    }

    handleInteData(dimension) {
        if (dimension.nativeData) {
            return dimension.nativeData;
        }

        const { monitoringLevels } = this.state;
        let monitoringLevel = '';
        let monitoringLevelId = dimension.get('monitoringLevelId');
        if (monitoringLevels) {
            monitoringLevels.forEach((item) => {
                if (item.id.toString() == monitoringLevelId) {
                    monitoringLevel = item.name;
                }
            });
        }
        let featureName = dimension.get('code');
        let formula = dimension.get('formula');
        if (formula) {
            let equation = formula.get('equation');
            let parameters = formula.get('parameters');
            let parametersArray = [];
            if (parameters) {
                parameters.forEach((parameter) => {
                    let obj = {};
                    obj.name = parameter.get('name');
                    obj.pointId = parameter.get('pointId');
                    parametersArray.push(obj);
                });
            }
            formula = {
                equation: equation,
                parameters: parametersArray,
            };
        }
        let obj = {
            monitoringLevel: monitoringLevel,
            description: dimension.get('description'),
            name: featureName,
            key: dimension.get('id'),
            nominal: objectUtility.toFixed(dimension.get('nominal'), 2),
            formula: formula,
            parentCode: dimension.get('name'),
            childrenCode: dimension.get('code'),
            isFunctional: dimension.get('isFunctional'),
        };
        let tolerances = dimension.get('tolerances') || [];
        tolerances.forEach((tolerance) => {
            if (tolerance.get('value') || tolerance.get('value') === 0) {
                obj[tolerance.get('code')] = objectUtility.toFixed(tolerance.get('value'), 2);
            } else {
                obj[tolerance.get('code')] = '';
            }
        });

        dimension.nativeData = obj;
        return obj;
    }

    handlerRowClick(data, index) {
        const { selectedKey } = this.state;
        let keys = {};
        if (selectedKey != data.key) {
            keys = data;
        }
        this.setState({
            selectedKey: keys.key,
        });
        const { onClickRow } = this.props;
        onClickRow && onClickRow(keys);
    }
}

export default reduxUtility.connectComponent({
    component: MonitoringManagementTable,
    stateProps: ['lang', 'parts'],
    actionProps: [],
});
