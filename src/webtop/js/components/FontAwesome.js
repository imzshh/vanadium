/**
 * Created by benyue.liu on 2017/6/12.
 */
import React, {Component} from 'react';

class FontAwesome extends Component {

    render(){
        const {type} = this.props;
        if(!type){
            return null;
        }
        return (
            <i className={`fa fa-fw fa-${type}`} aria-hidden="true"></i>
        )
    }
}

module.exports = FontAwesome;