/**
 * Created by jianglei on 2016/3/31.
 */
import React, {Component, PropTypes} from 'react';
import {Table, Icon} from 'antd';

class TendencyMetricGridPage extends Component {
    render() {
        const {statistics, valueType} = this.props;
        let rowData = {key: 1};
        Object.assign(rowData, ...statistics);
        console.log(valueType);
        var columns = [];
        if (valueType == 'measured') {
            columns = this.getMeasuredColumns();
        } else {
            columns = this.getDeviationColumns();
        }
        return <Table columns={columns} dataSource={[rowData]} pagination={false}></Table>
    }

    getMeasuredColumns() {
        return [{
            title: '测点名称',
            dataIndex: 'name',
            key: 'name',
        }, {
            title: '样本数 ',
            dataIndex: 'samplesCount',
            key: 'samplesCount',
        }, {
            title: '均值',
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
            title: '最小值',
            dataIndex: 'measuredMinimum',
            key: 'measuredMinimum',
        }, {
            title: '最大值',
            dataIndex: 'measuredMaximum',
            key: 'measuredMaximum',
        }, {
            title: '极差',
            dataIndex: 'range',
            key: 'range',
        }, {
            title: '合格率',
            dataIndex: 'measuredPercentageOfPass',
            key: 'measuredPercentageOfPass',
        }];
    }

    getDeviationColumns() {
        return [{
            title: '测点名称',
            dataIndex: 'name',
            key: 'name',
        }, {
            title: '样本数 ',
            dataIndex: 'samplesCount',
            key: 'samplesCount',
        }, {
            title: '均值',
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
            title: '最小值',
            dataIndex: 'minimum',
            key: 'minimum',
        }, {
            title: '最大值',
            dataIndex: 'maximum',
            key: 'maximum',
        }, {
            title: '极差',
            dataIndex: 'range',
            key: 'range',
        }, {
            title: '合格率',
            dataIndex: 'percentageOfPass',
            key: 'percentageOfPass',
        }];
    }
}
module.exports = TendencyMetricGridPage;