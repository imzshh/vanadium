/**
 * Created by Administrator on 2016/6/16.
 */
import React, {Component, PropTypes} from 'react';
import {Link} from 'react-router';
import * as reduxUtility from '../utilities/reduxUtility';

class DataDetailsNav extends Component {

    render(){
        let {data} = this.props;
        const linkNav = this.forEachData(data);
        return(
            <ul className='v-chart-nav'>
                {linkNav}
            </ul>
        )
    }

    forEachData(data){
        let liList = [];
        if(data){
            data.forEach(item => {
                liList.push(<li key={item.name}><Link to={item.url}>{item.label}</Link></li>);
            });
        }
        return liList;
    }
}

export default reduxUtility.connectComponent({
    component: DataDetailsNav,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});