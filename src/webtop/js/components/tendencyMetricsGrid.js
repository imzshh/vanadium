/**
 * Created by jianglei on 2016/3/31.
 */
import React, {Component, PropTypes} from 'react';
import {Table, Icon} from 'antd';

class TendencyMetricGridPage extends Component {
    render() {
        const {statistics, valueType, lang} = this.props;
        console.log(statistics);
        let rowData = {key: 1};
        Object.assign(rowData, ...statistics);
        var columns = [];
        if (valueType == 'measured') {
            columns = this.getMeasuredColumns(lang);
        } else {
            columns = this.getDeviationColumns(lang);
        }
        return <Table columns={columns} dataSource={[rowData]} pagination={false}></Table>
    }

    getMeasuredColumns(lang) {
        return [{
            title: lang.pointName,
            dataIndex: 'name',
            key: 'name',
        }, {
            title: lang.samplesCount,
            dataIndex: 'samplesCount',
            key: 'samplesCount',
        }, {
            title: lang.average,
            dataIndex: 'measuredAverage',
            key: 'measuredAverage',
        }, {
            title: 'σ',
            dataIndex: 'measuredSigma',
            key: 'measuredSigma',
        }, {
            title: '6σ',
            dataIndex: 'measuredSixSigma',
            key: 'measuredSixSigma',
        }, {
            title: 'CP',
            dataIndex: 'measuredCP',
            key: 'measuredCP',
        }, {
            title: 'CPK',
            dataIndex: 'measuredCPK',
            key: 'measuredCPK',
        }, {
            title: 'PP',
            dataIndex: 'measuredPP',
            key: 'measuredPP',
        }, {
            title: 'PPK',
            dataIndex: 'measuredPPK',
            key: 'measuredPPK',
        }, {
            title: lang.minimum,
            dataIndex: 'measuredMinimum',
            key: 'measuredMinimum',
        }, {
            title: lang.maximum,
            dataIndex: 'measuredMaximum',
            key: 'measuredMaximum',
        }, {
            title: lang.range,
            dataIndex: 'measuredRange',
            key: 'measuredRange',
        }, {
            title: lang.percentageOfPass,
            dataIndex: 'measuredPercentageOfPass',
            key: 'measuredPercentageOfPass',
        }];
    }

    getDeviationColumns(lang) {
        return [{
            title: lang.pointName,
            dataIndex: 'name',
            key: 'name',
        }, {
            title: lang.samplesCount,
            dataIndex: 'samplesCount',
            key: 'samplesCount',
        }, {
            title: lang.average,
            dataIndex: 'average',
            key: 'average',
        }, {
            title: 'σ',
            dataIndex: 'sigma',
            key: 'sigma',
        }, {
            title: '6σ',
            dataIndex: 'sixSigma',
            key: 'sixSigma',
        }, {
            title: 'CP',
            dataIndex: 'cp',
            key: 'cp',
        }, {
            title: 'CPK',
            dataIndex: 'cpk',
            key: 'cpk',
        }, {
            title: 'PP',
            dataIndex: 'pp',
            key: 'pp',
        }, {
            title: 'PPK',
            dataIndex: 'ppk',
            key: 'ppk',
        }, {
            title: lang.minimum,
            dataIndex: 'minimum',
            key: 'minimum',
        }, {
            title: lang.maximum,
            dataIndex: 'maximum',
            key: 'maximum',
        }, {
            title: lang.range,
            dataIndex: 'range',
            key: 'range',
        }, {
            title: lang.percentageOfPass,
            dataIndex: 'percentageOfPass',
            key: 'percentageOfPass',
        }];
    }
}
module.exports = TendencyMetricGridPage;