/**
 * Created by jianglei on 2016/3/31.
 */
import React, {Component, PropTypes} from 'react';
import {Table, Icon} from 'antd';

class TendencyMetricGrid extends Component {
    render() {
        const {statistics, valueType, lang} = this.props;
        let rowData = {key: 1};
        Object.assign(rowData, ...statistics);
        var columns = [];
        if (valueType == 'measured') {
            columns = this.getMeasuredColumns(lang);
        } else {
            columns = this.getDeviationColumns(lang);
        }
        return <Table bodyStyle={{height: 57}} columns={columns} dataSource={[rowData]} pagination={false} scroll={{x:200,y:200}} size="middle"></Table>
    }

    getMeasuredColumns(lang) {
        return [{
            title: lang.pointName,
            dataIndex: 'name',
            key: 'name',
            width: 120
        }, {
            title: lang.samplesCount,
            dataIndex: 'samplesCount',
            key: 'samplesCount',
            width: 80
        }, {
            title: lang.average,
            dataIndex: 'measuredAverage',
            key: 'measuredAverage',
            width: 80
        }, {
            title: 'σ',
            dataIndex: 'measuredSigma',
            key: 'measuredSigma',
            width: 80
        }, {
            title: '6σ',
            dataIndex: 'measuredSixSigma',
            key: 'measuredSixSigma',
            width: 80
        }, {
            title: 'CP',
            dataIndex: 'measuredCP',
            key: 'measuredCP',
            width: 80
        }, {
            title: 'CPK',
            dataIndex: 'measuredCPK',
            key: 'measuredCPK',
            width: 80
        }, {
            title: 'PP',
            dataIndex: 'measuredPP',
            key: 'measuredPP',
            width: 80
        }, {
            title: 'PPK',
            dataIndex: 'measuredPPK',
            key: 'measuredPPK',
            width: 80
        }, {
            title: lang.minimal,
            dataIndex: 'measuredMinimum',
            key: 'measuredMinimum',
            width: 80
        }, {
            title: lang.maximal,
            dataIndex: 'measuredMaximum',
            key: 'measuredMaximum',
            width: 80
        }, {
            title: lang.range,
            dataIndex: 'measuredRange',
            key: 'measuredRange',
            width: 80
        }, {
            title: lang.percentageOfPass,
            dataIndex: 'measuredPercentageOfPass',
            key: 'measuredPercentageOfPass',
            width: 80
        }];
    }

    getDeviationColumns(lang) {
        return [{
            title: lang.pointName,
            dataIndex: 'name',
            key: 'name',
            width: 120
        }, {
            title: lang.samplesCount,
            dataIndex: 'samplesCount',
            key: 'samplesCount',
            width: 80
        }, {
            title: lang.average,
            dataIndex: 'average',
            key: 'average',
            width: 80
        }, {
            title: 'σ',
            dataIndex: 'sigma',
            key: 'sigma',
            width: 80
        }, {
            title: '6σ',
            dataIndex: 'sixSigma',
            key: 'sixSigma',
            width: 80
        }, {
            title: 'CP',
            dataIndex: 'cp',
            key: 'cp',
            width: 80
        }, {
            title: 'CPK',
            dataIndex: 'cpk',
            key: 'cpk',
            width: 80
        }, {
            title: 'PP',
            dataIndex: 'pp',
            key: 'pp',
            width: 80
        }, {
            title: 'PPK',
            dataIndex: 'ppk',
            key: 'ppk',
            width: 80
        }, {
            title: lang.minimal,
            dataIndex: 'minimal',
            key: 'minimal',
            width: 80
        }, {
            title: lang.maximal,
            dataIndex: 'maximal',
            key: 'maximal',
            width: 80
        }, {
            title: lang.range,
            dataIndex: 'range',
            key: 'range',
            width: 80
        }, {
            title: lang.percentageOfPass,
            dataIndex: 'percentageOfPass',
            key: 'percentageOfPass',
            width: 80
        }];
    }
}
module.exports = TendencyMetricGrid;