/**
 * Created by jianglei on 2016/4/27.
 */
import React, {Component, PropTypes} from 'react';
import {Table} from 'antd';
import * as webtop from '../utilities/webtopUtility';

class CorrelationGrid extends Component {
    render() {
        const {correlationData} =this.props;
        let columns = [], data = [];
        if (correlationData) {
            let j = 0;
            correlationData.forEach(row=> {
                let i = 0, rowdata = {};
                row.forEach(clomun=> {
                    if (i == 0) {
                        rowdata.name = clomun;
                    } else {
                        rowdata['#' + i] = clomun;
                    }
                    if (j == 0) {
                        if (i == 0) {
                            columns.push({
                                title: "测点名",
                                dataIndex: 'name',
                                key: 'name',
                            });
                        } else {
                            columns.push({
                                title: '#' + i,
                                dataIndex: '#' + i,
                                key: '#' + i,
                            });
                        }
                    }
                    i++;
                });
                rowdata.key = j;
                data.push(rowdata);
                j++;
            });
        }
        const pagination = {
            pageSize: 50,
            total: data.length
        };

        return <div><Table columns={columns} dataSource={data} pagination={pagination}/></div>
    }

    shouldComponentUpdate(nextProps, nextState) {
        return (nextProps.correlationData != this.props.correlationData && nextProps.correlationData != undefined);
    }
}
module.exports = CorrelationGrid;