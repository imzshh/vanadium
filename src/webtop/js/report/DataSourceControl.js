/**
 * Created by benyue.liu on 2017/5/18.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

class DataSourceControl extends Component {

    render(){
        const {dataSource} = this.props;
        const menuLi = [];
        if(dataSource){
            Object.keys(dataSource).forEach((key,index) => {
                menuLi.push(<li key={index}><label/><span>{key}</span></li>);
            });
        }
        return (
            <div className="v-report-data-source-container">
                <ul className="v-data-source-menu">
                    {menuLi}
                </ul>
            </div>
        )
    }

    shouldComponentUpdate(nextProps){
        return nextProps.dataSource != this.props.dataSource;
    }
}

export default reduxUtility.connectComponent({
    component: DataSourceControl,
    stateProps: [
        'lang'
    ],
    actionProps: []
});